# MELORA Website

The official product website for MELORA, the premium Android music player.
Design mirrors the app: Liquid Glass surfaces, Poppins type, deep navy ground,
and real screenshots captured from the current release.

## Stack

Vite + vanilla HTML/CSS/JS. No framework, no backend, no analytics.
Content is a single page (`index.html`) styled by `src/styles.css`;
behaviour lives in `src/main.js`.

## Updating for a new release

Edit only `src/release-data.js` (version, tag, assets, sizes, SHA-256),
replace files in `public/shots/` when screens change, then redeploy.
The download buttons, architecture picker and checksum table all read
from that one file.

## Develop

```bash
npm install
npm run dev      # local development
npm run build    # production build to dist/
npm run preview  # preview the production build
```

## Deployment

Deployed on Vercel from the `main` branch (framework preset: Vite,
build command `npm run build`, output `dist`).

## License

GPL-3.0-or-later, matching the MELORA project. Screenshots are captures
of the application itself.
