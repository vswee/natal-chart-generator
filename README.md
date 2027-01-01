# Natal Chart Browser by Flat18

Browser-based natal chart calculator with a polished, mobile-friendly UI. It uses Swiss Ephemeris for chart calculations, supports relationship comparison, and generates share/export assets entirely in the browser.

## Live Demo

- [natal-chart.flat18.app](https://natal-chart.flat18.app/)

## Features

- Birth form with address lookup, manual coordinates, and time zone override
- Natal chart calculation in the browser
- Simplified chart, placements, aspects, interpretation panels, and daily horoscope rail
- Relationship compare and composite chart tools
- Share image, GIF, reel, and PDF export
- Local profile storage for saved birth data and recent share media
- Lazy-loaded ephemeris engine so the landing page stays lighter until the user submits birth data

## How It Works

- Chart calculations run client-side after the user submits birth data.
- Swiss Ephemeris is loaded on demand through `swisseph-wasm`.
- Geocoding uses Nominatim / OpenStreetMap when a birthplace or address needs coordinates.
- Most app state stays on the device in local storage.

## Getting Started

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Preview the Production Build

```bash
npm run preview
```

## Deployment

The production site is deployed with Cloudflare Pages from the `vswee/natal-chart-generator` GitHub repository.

- Cloudflare Pages project: `natal-chart-generator`
- Production branch: `master`
- Build command: `npm run build`
- Build output directory: `dist`
- Production domain: [natal-chart.flat18.app](https://natal-chart.flat18.app/)

### Production release

Commit the reviewed release changes to `master`, then push the branch. Cloudflare Pages automatically builds and deploys it:

```bash
git push origin master
```

In the Cloudflare dashboard, open **Workers & Pages → `natal-chart-generator` → Deployments**. Confirm the latest row is marked **Production**, shows the expected commit, and has a successful status. The production deployment is aliased to `natal-chart.flat18.app`.

### Manual direct upload

If a direct upload is needed instead of the Git-triggered build, build locally and deploy `dist` with Wrangler:

```bash
npm run build
npx wrangler pages deploy dist --project-name natal-chart-generator --branch master
```

Wrangler must be authenticated to the Cloudflare account with Pages write access. It can use a saved `wrangler login` session or the `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` environment variables. Keep API tokens out of the repository. Check the deployment in Cloudflare Pages or list recent deployments with:

```bash
npx wrangler pages deployment list --project-name natal-chart-generator
```

## Tech Stack

- Vue 3
- Vite
- Swiss Ephemeris via `swisseph-wasm`
- `html2canvas`
- `jspdf`
- `@tabler/icons-vue`

## Privacy Notes

- Birth data can be saved locally in the browser if you use the profile feature.
- The only third-party lookup in the core flow is address geocoding.
- Chart calculations do not require a backend.

## Social Assets

- The OG image, square social image, favicon set, and manifest are generated from the raster source art in `public/social/_sources/`.
- The generator script lives at `scripts/generate-social-assets.py` and composes the final PNG and ICO assets from those raster inputs.
- Run it with `python3 scripts/generate-social-assets.py` in a Python environment that has Pillow installed.

## Repository Status

This is a public repository that tracks the production app. If you find a bug, open an issue or send a pull request.

## License

Licensed under [GPL-3.0-or-later](./LICENSE).

Swiss Ephemeris is dual-licensed (GPL/commercial). This project uses the GPL route through `swisseph-wasm`.

## Forecasts, profiles and offline use

Forecasts use the device time zone. The calendar samples local noon and brackets major aspect peaks in half-day intervals. Peak times are estimates. A reversal inside an interval can hide a brief contact. Calendar downloads request a 30-minute reminder. Delivery depends on the importing calendar.

Solar returns use the birthplace and the instant the Sun reaches its natal longitude. Secondary progressions use one day per 365.2422 days elapsed. Both require a supplied birth time.

Profile copies and journal entries live in this browser. The journal follows birth date, time and coordinates. Links include the active birth details and chart in the URL fragment, without partner charts, share media, saved copies or journal entries. Reset clears all local charts and journals.

The production build generates a service worker. Load the app and generate a chart online before going offline. Address lookup needs a connection. Export tools load on demand.

## Release tests

Run `npm test` for time zone regressions. Build and serve with `npm run build` and `npm run preview -- --port 4199`. Run `npm run test:release` with Chrome installed. Pass a deployed URL with `npm run test:release -- https://natal-chart.flat18.app/`. Tests use synthetic inputs in a fresh browser context.
