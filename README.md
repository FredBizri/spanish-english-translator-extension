# Spanish to English Translator Chrome Extension

A Chrome extension that translates Spanish text to English when you hover over any visible text element. Works on paragraphs, links, headings, and any other text-containing elements on the page.

## Features

- 🎯 **Universal Text Detection**: Works on any visible text element (paragraphs, links, headings, etc.)
- 🖱️ **Hover Translation**: Simply hover over any Spanish text to see the English translation
- ⚡ **Fast & Cached**: Translations are cached for instant repeated access
- 🎨 **Clean UI**: Beautiful popup with smooth animations
- 🔄 **Dynamic Content Support**: Automatically works with dynamically loaded content using event delegation
- 🚀 **Lightweight**: No DOM manipulation - works with existing page elements

## Installation

### From Source

1. **Download or clone this repository**

2. **Open Chrome Extensions Page**
   - Open Chrome and navigate to `chrome://extensions/`
   - Or go to Menu → More Tools → Extensions

3. **Enable Developer Mode**
   - Toggle the "Developer mode" switch in the top right corner

4. **Load the Extension**
   - Click "Load unpacked"
   - Select the folder containing the extension files

5. **Add Icons (Optional)**
   - The extension will work without icons, but you can add:
     - `icon16.png` (16x16 pixels)
     - `icon48.png` (48x48 pixels)
     - `icon128.png` (128x128 pixels)
   - Place them in the extension root directory

## Usage

1. Navigate to any webpage with Spanish text
2. Hover your mouse over any visible text element (paragraph, link, heading, etc.)
3. The text will be underlined and a popup will appear with the English translation
4. Move your mouse away to hide the translation

**Note**: The extension automatically detects and translates any visible text element on the page, including:
- Paragraphs (`<p>`)
- Links (`<a>`)
- Headings (`<h1>`-`<h6>`)
- List items (`<li>`)
- Buttons, labels, and other text-containing elements

## How It Works

- The extension uses **event delegation** - a single listener on the document body catches all hover events
- When you hover over any element, it validates if the element contains translatable text
- Elements are checked for visibility, meaningful text content, and excluded if they're scripts, styles, or hidden elements
- The full text content of the hovered element is extracted and translated
- Translations are provided via the MyMemory Translation API (free tier)
- Translations are cached in memory to improve performance and reduce API calls
- Uses a 150ms debounce delay to prevent excessive API calls during rapid mouse movements

## Technical Details

### Files Structure

```
├── manifest.json      # Extension configuration
├── content.js         # Main content script for translation
├── styles.css         # Styling for translation popup
└── README.md         # This file
```

### Translation API

The extension uses the MyMemory Translation API (https://mymemory.translated.net/), which provides:
- Free tier with reasonable rate limits
- No API key required for basic usage
- Spanish to English translation support

### Browser Compatibility

- Chrome (Manifest V3)
- Edge (Chromium-based)
- Other Chromium-based browsers

## Customization

You can modify the following in `content.js`:

- **Minimum Text Length**: Adjust `CONFIG.minTextLength` to filter shorter text (default: 3 characters)
- **Skip Selectors**: Modify `CONFIG.skipSelectors` to exclude additional element types from translation
- **Translation API**: Modify `CONFIG.translationAPI` to use a different translation service
- **Hover Delay**: Change the timeout value in `handleElementHover()` (currently 150ms) to adjust responsiveness

## Limitations

- Requires internet connection for translations
- Free API tier has rate limits (MyMemory API free tier)
- Elements must be visible (not hidden via CSS) to be translatable
- Very short text (less than 3 characters by default) is skipped
- Elements containing only special characters (no letters) are skipped

## Troubleshooting

**Translations not appearing?**
- Check your internet connection
- Open browser console (F12) to see any error messages
- Ensure the page has loaded completely

**Extension not working on a specific site?**
- Some sites may block content scripts
- Try refreshing the page
- Check if the site uses iframes (extension may need additional configuration)

## License

This project is open source and available for personal and commercial use.

## Contributing

Feel free to submit issues, fork the repository, and create pull requests for any improvements.

