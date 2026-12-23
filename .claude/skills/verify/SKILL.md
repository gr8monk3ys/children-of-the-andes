---
name: verify
description: Builds this static site and checks its words, links, privacy rules and worksheets, then its pages in a browser.
---

# Verify the site

```sh
npm test                 # builds dist/, then the checks that need no browser (about a second)
npm ci && npx playwright install chromium && npm run test:browser
```

The browser run opens every page at phone and computer width, runs axe, uses the slider and the worksheet
maker, counts printed pages and leaves pictures in `evidence/`. Look at the pictures after a change to
`src/style.css` or `src/pages.js`. Where no browser can be installed, CI's `browser` job does the same.
