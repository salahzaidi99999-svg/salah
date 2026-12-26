# shosho dz

متجر شوشوات، إكسسوارات وجوارب. Cloudflare Worker + D1.

- `site/`: the shop. `npm install`, `npm run dev`, `npm run deploy` (it also creates missing tables from `schema.sql`).
- `img/`: pictures, rendered by `tools/render.py`.
- Secrets live only on the worker: `PEPPER`, `SETUP_CODE`, `DHD_KEY`, `OWNER_EMAIL` (the login email).
- Products and prices are edited in the shop's own panel (`/#manage`); `site/src/seed.json` is only the starting catalogue.
