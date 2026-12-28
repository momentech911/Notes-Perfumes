# NOTE Perfume Market

Online store front for NOTE Perfume Market, in English and Arabic. Plain HTML, CSS and JavaScript: nothing to install or build.

## Open it

Open `index.html` in a browser, or run `python3 -m http.server` in this folder and visit http://localhost:8000.

## What is where

| Path | What it holds |
| --- | --- |
| `index.html` | Page structure and fixed text |
| `css/styles.css` | Colours, fonts, sizes and phone, tablet and desktop layouts |
| `js/products.js` | The perfume list in both languages, plus the best sellers, new perfumes and gift box sets. Edit names, prices and scents here |
| `js/i18n.js` | Arabic text, prices and counts |
| `js/home.js` | Home page slider, scent finder and category tiles |
| `js/gifts.js` | Gift boxes: ready-made sets and the page where the shopper fills a box |
| `js/settings.js` | WhatsApp number and delivery price |
| `js/admin.js` | Preview admin panel at `#admin`: add, edit and hide perfumes, and set the best seller and new lists. It saves in the browser only; remove its footer link before launch |
| `js/store.js` | Shop, filters, sorting, product page, bag and checkout |
| `img/` | Bottle photos, with the cap on and off |
| `tools/build-single-file.py` | Packs everything into one HTML file for sending |
| `tools/retouch-photos.py` | Record of how the shop photos were retouched (needs the original photos) |

Fonts: Amiri for headings (the closest match to the logo), Poppins for English text, IBM Plex Sans Arabic for Arabic text.

## Before launch

This is a preview. It does not take payments or send orders.

- Real from the shop signs: the 30, 50 and 100 ml sizes, and the prices and accords of Bombshell, Valaya, Athenais and L'Interdit (except the L'Interdit 100 ml price).
- Samples to replace: the best seller and new lists, the ready-made gift sets, all other perfumes, prices and scents, and the delivery terms (QAR 20, free from QAR 200).
- The shop uses the same bottle for every perfume, so all the photos are one retouched bottle photo in six liquid colours. Change a perfume's colour with `j` in `js/products.js`.
- Check the use of other brands' names with a trademark adviser.
- Have a native speaker review the Arabic text.
