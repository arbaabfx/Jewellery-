# Aurelia Fine Jewellery (fictional concept demo)
Static, WhatsApp-first catalogue. No backend, no payments, no keys. Deploy on Netlify or GitHub Pages.

## Files
- `index.html`, `styles.css`, `app.js`
- `data/products.json` (catalogue, up to 40 items), `data/rates.json` (fallback rates)
- `img/` (736px) and `img/sm/` (480px). `_headers` (Netlify), `robots.txt`
- `scripts/build_data.py` (rebuilds products.json), `scripts/audit.py` (checks paths, sizes, orphans)

## Change the WhatsApp number
Edit `CONFIG` at the top of `app.js` (`CLIENT_WHATSAPP_NUMBER`, `PHONE_DISPLAY`). The demo number 919818082060 is also in the no-JS fallback links in `index.html` and the JSON-LD. Search and replace it there too.

## Live rates
Set `CONFIG.RATES_ENDPOINT` in `app.js` to an https URL that returns the same JSON shape as `data/rates.json`. If it fails or times out (4 s), the site uses `data/rates.json`. Update that file's values and `lastUpdated` regularly.

## Add a design
Put `name.jpg` in `img/` (736px wide) and `img/sm/` (480px wide), add the item to `products.json` with `images: {"studio": {...}}` and/or `"model"`. If both views exist, a toggle appears. Then run `python3 scripts/audit.py`.

## Before going live for a real client
Replace the sample address, phone, hours, photos and rates, and use only photos you own or have rights to. Set the full URL in `og:image` and add a canonical link.
