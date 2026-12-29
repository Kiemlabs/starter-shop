# Side B

A fictional independent record shop with six original sleeves, three genre filters, product pages and a server-rendered shopping bag. The entire storefront works without browser JavaScript.

## Run locally

Use Node.js 22.18 or newer and npm in a clone or GitHub template. The project pins [Kiem](https://kiem.build/) 0.0.1-alpha.8 as `kiem`.

```sh
npm ci
npm run dev
```

Open the URL printed by Kiem. To check links, build, exercise the production request handlers in memory and preview the result, run

```sh
npm run check -- --links
npm test
npm run preview
```

## Take a tour

1. Filter by genre and open a record. Each link points to a separate static page. `src/catalog.ts` supplies the records, genre list and prices in cents. Keep product IDs unique and use lowercase ASCII letters only.
2. Enable first-party cookies. Add **Canal No. 5** twice, then **Iris in April**. The bag should show €77.50. Try changing the quantity, removing a record and refreshing the page.
3. Inspect `src/pages/bag.page.ts`. The GET loader and POST action share one route. The action accepts up to nine copies per title and redirects with HTTP 303 after each successful change.
4. Check `src/bag.ts`. A session cookie stores IDs and counts. Each request recalculates totals from the catalog. Unknown IDs and invalid counts are ignored. `npm test` exercises separate bags, malformed inputs, totals and cross-origin rejection.
5. Choose **Finish demo** to clear the cookie. Inspect `npm run kiem -- why /bag --server` and `npm run check -- --max-js 0` to see what runs where.

No payments, orders or stock reservations are made. The cookie is editable, and simultaneous updates may overwrite one another. Replace this sample bag with persistent, transactional order handling and verify stock, prices and payment on the server before operating a real shop.

## Deployment

Before publishing, replace `sideb.example` throughout `src/` with your own host. Supply a raster Open Graph image in `src/layouts/Site.kiem` for preview clients that do not support SVG. Run `npm test` to recheck canonical URLs and social metadata.

Run `npm run build` and deploy the complete `dist/` directory on Node. Run `npm start` from the project root (or `node dist/server.mjs`). Serving only `dist/client/` omits the request handlers. Keep the server files outside the public directory. Behind a reverse proxy, set `KIEM_ORIGIN` to the exact public origin, including the scheme and any non-default port. Use the local defaults during development.

Original demo content and illustrations. MIT licensed.
