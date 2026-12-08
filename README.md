# Macro Dinner (PWA)

Static, no build step, no API keys. Enter calories/macros, then pick:
- **Eat out**: "Best matches near you" — specific meals ranked by fit to your target. Every option that fits (Strict/Normal/Loose) per restaurant, incl. combos and build-your-own (Chipotle, Qdoba, Cava, Sweetgreen, Subway). 37 chains / 350 menu items in `menus.js`; Chipotle and Chick-fil-A verified against official nutrition (others marked Est.); local places get Estimate meals for their cuisine. Typed-in search radius in miles (1–50).
- **Eat in**: 45 built-in dinners ranked by fit; add dinners to a plan -> combined grocery list with name-brand product suggestions (`products.js`), nearby grocery stores, and the picked store's store brand. Checkboxes saved locally, share/copy.

## Run locally
`python3 -m http.server 8000` then open http://localhost:8000 (service worker works on localhost).

## Deploy (any static host, must be HTTPS)
Upload this folder's files as-is: index.html, app.js, logic.js, recipes.js, styles.css, sw.js, manifest.webmanifest, icons/.
GitHub Pages: push to a repo, Settings -> Pages -> deploy from branch root. Works in a sub-path (all URLs are relative).
When you change files, bump `CACHE` in sw.js so installed apps refresh.

## Tests
- `node tests/logic.test.js` (ranking, grocery aggregation, live map lookups)
- `tests/e2e.puppeteer.js` (headless Chrome; needs `npm i puppeteer-core`)

Nutrition values are estimates. Map data (c) OpenStreetMap contributors.
