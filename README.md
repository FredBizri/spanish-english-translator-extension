# Spanish to English Translator Chrome Extension

A Chrome extension that translates Spanish sentences to English when you hover over them. The extension automatically identifies the main body text of a webpage and provides instant translations.

## Features

- 🎯 **Automatic Content Detection**: Identifies main body text on any webpage
- 🖱️ **Hover Translation**: Simply hover over a Spanish sentence to see the English translation
- ⚡ **Fast & Cached**: Translations are cached for instant repeated access
- 🎨 **Clean UI**: Beautiful popup with smooth animations
- 🔄 **Dynamic Content Support**: Works with dynamically loaded content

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
2. Hover your mouse over any Spanish sentence
3. The sentence will be underlined and a popup will appear with the English translation
4. Move your mouse away to hide the translation

## How It Works

- The extension uses content scripts to inject functionality into web pages
- It identifies main content areas using common HTML selectors (article, main, content, etc.)
- Sentences are detected using Spanish punctuation patterns
- Translations are provided via the MyMemory Translation API (free tier)
- Translations are cached to improve performance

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

- **Main Content Selectors**: Change `CONFIG.mainContentSelectors` to target different page elements
- **Minimum Sentence Length**: Adjust `CONFIG.minSentenceLength` to filter shorter text
- **Translation API**: Modify `CONFIG.translationAPI` to use a different translation service

## Limitations

- Requires internet connection for translations
- Free API tier has rate limits
- Sentence detection may not be perfect for all text formats
- Works best with standard Spanish punctuation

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

