// Spanish to English Translator Extension
// Translates any visible text, paragraph, or link on hover

(function() {
  'use strict';

  // Configuration
  const CONFIG = {
    // Minimum text length to translate
    minTextLength: 3,
    // Translation API endpoint (MyMemory Translation API - free tier)
    translationAPI: 'https://api.mymemory.translated.net/get',
    // Elements to skip (non-visible or system elements)
    skipSelectors: [
      'script',
      'style',
      'noscript',
      'meta',
      'head',
      'title',
      'link',
      'svg',
      'canvas',
      'iframe',
      'object',
      'embed'
    ],
    // Elements that typically contain translatable text
    textElementSelectors: [
      'p', 'span', 'div', 'a', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
      'li', 'td', 'th', 'label', 'button', 'strong', 'em', 'b', 'i',
      'blockquote', 'cite', 'q', 'abbr', 'time', 'mark', 'small',
      'article', 'section', 'aside', 'header', 'footer', 'nav',
      'figcaption', 'caption', 'summary', 'details'
    ]
  };

  let translationPopup = null;
  let currentHoveredElement = null;
  let translationCache = new Map();
  let hoverTimeout = null;

  // Initialize the extension
  function init() {
    // Wait for page to be fully loaded
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', setupHoverListeners);
    } else {
      setupHoverListeners();
    }

    // Also handle dynamically added content
    observeContentChanges();
  }

  // Setup hover listeners using event delegation
  function setupHoverListeners() {
    // Use event delegation on document body to catch all hover events
    document.addEventListener('mouseover', handleElementHover, true);
    document.addEventListener('mouseout', handleElementLeave, true);
  }

  // Check if an element should be translatable
  function isTranslatableElement(element) {
    if (!element || element.nodeType !== Node.ELEMENT_NODE) {
      return false;
    }

    // Skip if it's one of our own elements
    if (element.classList && 
        (element.classList.contains('translation-popup'))) {
      return false;
    }

    // Skip script, style, and other non-visible elements
    const tagName = element.tagName.toLowerCase();
    if (CONFIG.skipSelectors.includes(tagName)) {
      return false;
    }

    // Skip if element is hidden
    const style = window.getComputedStyle(element);
    if (style.display === 'none' || 
        style.visibility === 'hidden' || 
        style.opacity === '0') {
      return false;
    }

    // Get text content (excluding child elements to avoid duplicates)
    const text = getDirectTextContent(element);
    const trimmedText = text.trim();

    // Must have meaningful text content
    if (!trimmedText || trimmedText.length < CONFIG.minTextLength) {
      return false;
    }

    // Skip if element only contains whitespace or special characters
    if (!/[a-zA-ZÀ-ÿ]/.test(trimmedText)) {
      return false;
    }

    return true;
  }

  // Get direct text content of an element (excluding nested elements)
  function getDirectTextContent(element) {
    let text = '';
    for (const node of element.childNodes) {
      if (node.nodeType === Node.TEXT_NODE) {
        text += node.textContent;
      }
    }
    return text.trim();
  }

  // Get full text content for translation (including nested text)
  function getFullTextContent(element) {
    // Clone the element to avoid modifying the original
    const clone = element.cloneNode(true);
    
    // Remove script and style tags from clone
    const scripts = clone.querySelectorAll('script, style');
    scripts.forEach(el => el.remove());
    
    return clone.textContent.trim();
  }

  // Handle element hover
  function handleElementHover(event) {
    const element = event.target;

    // Clear any existing timeout
    if (hoverTimeout) {
      clearTimeout(hoverTimeout);
      hoverTimeout = null;
    }

    // Check if this element is translatable
    if (!isTranslatableElement(element)) {
      return;
    }

    // Add a small delay to avoid triggering on rapid mouse movements
    hoverTimeout = setTimeout(async () => {
      // Double-check element is still valid and hovered
      if (!isTranslatableElement(element)) {
        return;
      }

      currentHoveredElement = element;
      
      // Get the text to translate
      const textToTranslate = getFullTextContent(element);
      
      if (!textToTranslate || textToTranslate.length < CONFIG.minTextLength) {
        return;
      }

      // Add visual indicator
      element.classList.add('spanish-translatable', 'hovered');

      // Check cache first
      if (translationCache.has(textToTranslate)) {
        showTranslationPopup(element, translationCache.get(textToTranslate));
        return;
      }

      // Show loading state
      showTranslationPopup(element, 'Translating...');

      // Translate the text
      try {
        const translation = await translateText(textToTranslate);
        translationCache.set(textToTranslate, translation);
        
        // Only show if still hovering over the same element
        if (currentHoveredElement === element) {
          showTranslationPopup(element, translation);
        }
      } catch (error) {
        console.error('Translation error:', error);
        if (currentHoveredElement === element) {
          showTranslationPopup(element, 'Translation failed');
        }
      }
    }, 150); // 150ms delay to reduce rapid triggers
  }

  // Handle element leave
  function handleElementLeave(event) {
    const element = event.target;

    // Clear hover timeout
    if (hoverTimeout) {
      clearTimeout(hoverTimeout);
      hoverTimeout = null;
    }

    // Remove visual indicator
    if (element.classList) {
      element.classList.remove('hovered');
    }

    // Check if we're leaving the current hovered element
    if (currentHoveredElement === element) {
      currentHoveredElement = null;
      hideTranslationPopup();
    }
  }

  // Translate text using MyMemory Translation API
  async function translateText(text) {
    const url = `${CONFIG.translationAPI}?q=${encodeURIComponent(text)}&langpair=es|en`;
    
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Translation API error: ${response.status}`);
    }
    
    const data = await response.json();
    
    if (data.responseStatus === 200 && data.responseData) {
      return data.responseData.translatedText;
    } else {
      throw new Error('Translation API returned error');
    }
  }

  // Show translation popup
  function showTranslationPopup(element, translation) {
    // Remove existing popup
    if (translationPopup) {
      translationPopup.remove();
    }

    // Create popup
    translationPopup = document.createElement('div');
    translationPopup.className = 'translation-popup';
    translationPopup.textContent = translation;
    
    document.body.appendChild(translationPopup);

    // Position popup near the hovered element
    positionPopup(element, translationPopup);
  }

  // Position the popup relative to the element
  function positionPopup(element, popup) {
    const rect = element.getBoundingClientRect();
    const scrollX = window.pageXOffset || document.documentElement.scrollLeft;
    const scrollY = window.pageYOffset || document.documentElement.scrollTop;

    // Position above the element, centered horizontally
    let top = rect.top + scrollY - popup.offsetHeight - 10;
    let left = rect.left + scrollX + (rect.width / 2) - (popup.offsetWidth / 2);

    // Adjust if popup would go off screen
    if (top < scrollY) {
      // Put it below instead
      top = rect.bottom + scrollY + 10;
    }

    if (left < scrollX) {
      left = scrollX + 10;
    } else if (left + popup.offsetWidth > scrollX + window.innerWidth) {
      left = scrollX + window.innerWidth - popup.offsetWidth - 10;
    }

    popup.style.top = `${top}px`;
    popup.style.left = `${left}px`;
  }

  // Hide translation popup
  function hideTranslationPopup() {
    if (translationPopup) {
      translationPopup.remove();
      translationPopup = null;
    }
  }

  // Observe content changes for dynamically added content
  function observeContentChanges() {
    // No need to do anything special - event delegation handles new content automatically
    // But we can add a mutation observer to log for debugging if needed
    const observer = new MutationObserver((mutations) => {
      // Event delegation already handles new content, so we don't need to process mutations
      // This observer is here in case we need to add special handling in the future
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  // Initialize when script loads
  init();
})();
