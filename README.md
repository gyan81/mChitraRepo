# mChitra

A responsive, single-page art-gallery prototype built with React, TypeScript, and Vite.

## Run locally

```sh
npm install
npm run dev
```

Create a production build with `npm run build`; run `npm run typecheck` for TypeScript checks.

## Prototype boundaries

- The painting catalogue, artists, prices, and availability are illustrative sample data, not real inventory.
- Authentication is behind `src/services.ts` but is not connected to an identity provider. The UI validates inputs and then reports that authentication is unavailable; it does not persist passwords or claim a successful login.
- Checkout and payment are not integrated. No order or payment can be created.
- Shipping, returns, contact, and social details are deliberately left as placeholders until confirmed.
- Artwork image URLs are remote Unsplash image assets.
