# GT2 Auto — spare parts hub website

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3200.

## Before launch

- Fill in the `[bracketed]` business details in `src/lib/business.js`.
- Fill in warranty and return terms in `src/app/warranty/page.js`.
- Set real parts, prices, stock and photos in `src/data/db.json`.
  A `null` price shows "Price on request".
- Add shop photos to `public/assets/gallery/`.
- Set `NEXT_PUBLIC_SITE_URL` to the live domain.

## Things to know

- There is no admin panel and no cart. Every enquiry opens WhatsApp, using the
  `whatsapp` number in `src/lib/business.js`. The website stores nothing.
- Parts, kits and blog posts are edited by hand in `src/data/db.json`.
