// Spanish to English Translator Extension
// Detects main body text and translates sentences on hover

(function() {
  'use strict';

  // Configuration
  const CONFIG = {
    // Common selectors for main content
    mainContentSelectors: [
      'article',
      'main',
      '[role="main"]',
      '.content',
      '.post',
      '.article',
      '#content',
      '#main-content',
      'body' // fallback
    ],
    // Minimum sentence length to translate
    minSentenceLength: 3,
    // Translation API endpoint (MyMemory Translation API - free tier)
    translationAPI: 'https://api.mymemory.translated.net/get'
  };

  let translationPopup = null;
  let currentHoveredElement = null;
  let translationCache = new Map();

  // Initialize the extension
  function init() {
    // Wait for page to be fully loaded
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', processPage);
    } else {
      processPage();
    }
  }

  // Process the page to find main content and add hover listeners
  function processPage() {
    const mainContent = findMainContent();
    if (!mainContent) {
      console.log('Spanish Translator: Could not find main content');
      return;
    }

    // Process text nodes in the main content
    processTextNodes(mainContent);
    
    // Also handle dynamically added content
    observeContentChanges(mainContent);
  }

  // Find the main content area of the page
  function findMainContent() {
    for (const selector of CONFIG.mainContentSelectors) {
      const element = document.querySelector(selector);
      if (element && element !== document.body) {
        return element;
      }
    }
    return document.body;
  }

  // Process text nodes and wrap sentences
  function processTextNodes(container) {
    // Skip if container is already a spanish-sentence span
    if (container.classList && container.classList.contains('spanish-sentence')) {
      return;
    }

    const walker = document.createTreeWalker(
      container,
      NodeFilter.SHOW_TEXT,
      {
        acceptNode: function(node) {
          // Skip script and style tags
          const parent = node.parentElement;
          if (!parent || parent.tagName === 'SCRIPT' || parent.tagName === 'STYLE') {
            return NodeFilter.FILTER_REJECT;
          }
          // Skip if parent is already a spanish-sentence
          if (parent.classList && parent.classList.contains('spanish-sentence')) {
            return NodeFilter.FILTER_REJECT;
          }
          // Only process nodes with meaningful text
          if (node.textContent.trim().length < CONFIG.minSentenceLength) {
            return NodeFilter.FILTER_REJECT;
          }
          return NodeFilter.FILTER_ACCEPT;
        }
      }
    );

    const textNodes = [];
    let node;
    while (node = walker.nextNode()) {
      textNodes.push(node);
    }

    // Process each text node
    textNodes.forEach(textNode => {
      wrapSentences(textNode);
    });
  }

  // Wrap sentences in spans for hover detection
  function wrapSentences(textNode) {
    const text = textNode.textContent;
    if (!text || text.trim().length === 0) return;

    // Split text into sentences (Spanish sentence patterns)
    const sentences = splitIntoSentences(text);
    
    if (sentences.length <= 1) {
      // Single sentence or no sentence breaks, wrap the whole thing
      wrapTextNode(textNode, text);
      return;
    }

    // Create fragment with wrapped sentences
    const fragment = document.createDocumentFragment();
    const parent = textNode.parentNode;

    sentences.forEach((sentence, index) => {
      const trimmed = sentence.trim();
      if (trimmed.length === 0) {
        // Preserve whitespace
        if (sentence.length > 0) {
          fragment.appendChild(document.createTextNode(sentence));
        }
        return;
      }

      const span = document.createElement('span');
      span.className = 'spanish-sentence';
      span.textContent = trimmed;
      span.dataset.sentence = trimmed;
      
      // Add hover listeners
      span.addEventListener('mouseenter', handleSentenceHover);
      span.addEventListener('mouseleave', handleSentenceLeave);
      
      fragment.appendChild(span);
      
      // Add space after sentence if not last
      if (index < sentences.length - 1) {
        fragment.appendChild(document.createTextNode(' '));
      }
    });

    parent.replaceChild(fragment, textNode);
  }

  // Wrap a single text node
  function wrapTextNode(textNode, text) {
    const trimmed = text.trim();
    if (trimmed.length < CONFIG.minSentenceLength) {
      return; // Too short, skip
    }

    const span = document.createElement('span');
    span.className = 'spanish-sentence';
    span.textContent = trimmed;
    span.dataset.sentence = trimmed;
    
    span.addEventListener('mouseenter', handleSentenceHover);
    span.addEventListener('mouseleave', handleSentenceLeave);
    
    textNode.parentNode.replaceChild(span, textNode);
  }

  // Split text into sentences (handles Spanish punctuation)
  function splitIntoSentences(text) {
    // Spanish sentence endings: . ! ? followed by space or end of string
    // Also handle cases like "Dr." or "Sr." which shouldn't break sentences
    const sentenceRegex = /([.!?]+[\s]+|[.!?]+$)/g;
    const sentences = text.split(sentenceRegex);
    
    // Combine sentence with its punctuation
    const result = [];
    for (let i = 0; i < sentences.length; i += 2) {
      const sentence = sentences[i] || '';
      const punctuation = sentences[i + 1] || '';
      if (sentence.trim().length > 0) {
        result.push(sentence + punctuation);
      } else if (punctuation.length > 0) {
        result.push(punctuation);
      }
    }
    
    return result.length > 0 ? result : [text];
  }

  // Handle sentence hover
  async function handleSentenceHover(event) {
    const span = event.target;
    if (!span.classList.contains('spanish-sentence')) return;

    currentHoveredElement = span;
    const sentence = span.dataset.sentence.trim();
    
    if (!sentence || sentence.length < CONFIG.minSentenceLength) return;

    // Add underline
    span.classList.add('hovered');

    // Check cache first
    if (translationCache.has(sentence)) {
      showTranslationPopup(span, translationCache.get(sentence));
      return;
    }

    // Show loading state
    showTranslationPopup(span, 'Translating...');

    // Translate the sentence
    try {
      const translation = await translateText(sentence);
      translationCache.set(sentence, translation);
      
      // Only show if still hovering over the same element
      if (currentHoveredElement === span) {
        showTranslationPopup(span, translation);
      }
    } catch (error) {
      console.error('Translation error:', error);
      if (currentHoveredElement === span) {
        showTranslationPopup(span, 'Translation failed');
      }
    }
  }

  // Handle sentence leave
  function handleSentenceLeave(event) {
    const span = event.target;
    if (span.classList.contains('spanish-sentence')) {
      span.classList.remove('hovered');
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
  function observeContentChanges(container) {
    let isProcessing = false; // Flag to prevent infinite loops

    const observer = new MutationObserver((mutations) => {
      // Prevent recursive processing
      if (isProcessing) return;
      
      isProcessing = true;
      
      try {
        mutations.forEach((mutation) => {
          mutation.addedNodes.forEach((node) => {
            // Only process element nodes
            if (node.nodeType === Node.ELEMENT_NODE) {
              // Skip if it's already a spanish-sentence or contains spanish-sentence children
              if (node.classList && node.classList.contains('spanish-sentence')) {
                return;
              }
              // Skip if it's our translation popup
              if (node.classList && node.classList.contains('translation-popup')) {
                return;
              }
              // Skip script and style elements
              if (node.tagName === 'SCRIPT' || node.tagName === 'STYLE') {
                return;
              }
              processTextNodes(node);
            } else if (node.nodeType === Node.TEXT_NODE) {
              // Handle text nodes that are added directly
              const parent = node.parentElement;
              if (parent && 
                  parent.tagName !== 'SCRIPT' && 
                  parent.tagName !== 'STYLE' &&
                  !parent.classList.contains('spanish-sentence') &&
                  !parent.classList.contains('translation-popup')) {
                // Only process if parent doesn't already have spanish-sentence children
                if (!parent.querySelector('.spanish-sentence')) {
                  wrapSentences(node);
                }
              }
            }
          });
        });
      } finally {
        // Use setTimeout to ensure processing flag is reset after DOM updates
        setTimeout(() => {
          isProcessing = false;
        }, 0);
      }
    });

    observer.observe(container, {
      childList: true,
      subtree: true
    });
  }

  // Initialize when script loads
  init();
})();

