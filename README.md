# Accessible one-page business site

A fast, mobile-friendly one-page site for a fictional mobile notary, checked with axe-core at desktop, 200% zoom and 320 px on every push.

[![accessibility](https://github.com/quintoncolemantech-dev/small-business-site/actions/workflows/a11y.yml/badge.svg)](https://github.com/quintoncolemantech-dev/small-business-site/actions/workflows/a11y.yml) ![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)

![Demo](docs/demo.gif)

## What the check caught
The first axe run failed with serious contrast findings on 12 elements. The cause was the scroll fade-in: text started at opacity 0, so it was nearly invisible mid-animation and would stay invisible if the script failed. The fix animates movement only, and the page now passes at all three widths.

A visual review also caught the prices rendering gray instead of the accent color (a CSS specificity bug), now fixed.

## Features
- Skip link, visible focus, labeled form fields, errors written to a `role="status"` region
- Reduced-motion support
- No frameworks, no build step, one HTML file

**Northstar Mobile Notary is fictional.** Prices are examples.

## Run the check
```bash
npm install && npx playwright install chromium
npm test
```

## License
MIT
