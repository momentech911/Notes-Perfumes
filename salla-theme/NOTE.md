# NOTE theme

Salla's Raed React starter, dressed as the NOTE demo. What was added to the starter:

| Block or page | File | What the merchant sets in the theme editor |
| --- | --- | --- |
| Hero with sliding bottles | `app/components/home/NoteHero.tsx` | Title, text, buttons, perfumes |
| Gift boxes | `app/components/home/NoteGiftBoxes.tsx` | Boxes (title, bottles, category), ready-made sets, offer switch |
| Category tiles | `app/components/home/NoteCategories.tsx` | Title, link, two pictures per tile |
| Scent finder | `app/components/home/NoteScents.tsx` | Scents, each one a Salla product tag |
| `/gift-box` | `app/routes/gift-box.tsx` | Uses the gift boxes block on the home page |
| WhatsApp button | `app/components/note/WhatsAppButton.tsx` | On/off; the number is the store's own contact |

## Gift boxes

The theme never changes a price. For each box size the store needs:

1. A category holding that size's bottles, each bottle a product of its own ("Bombshell 30 ml").
2. A Salla offer on that category: buy 4 get 1 free (30 ml), buy 2 get 1 free (50 ml and 100 ml).

Salla's docs do not say which bottle such an offer makes free. The builder adds the cheapest one last, but
this has to be tried on a demo store. Keep the block's `offer_active` off until the cart shows the right
price: while it is off the theme promises no free bottle.

## Look at it without a Salla account

```bash
node ../tools/salla-preview/server.mjs   # sample data on port 9900, not Salla
export VITE_API_URL=http://localhost:9900/store/v1 VITE_STORE_DOMAIN=note.test
pnpm build && pnpm preview --port 5173   # then open http://localhost:5173/ar
```

The cart, checkout, size picker and add-to-cart button come from Salla, so check those with
`salla theme dev` and a demo store.
