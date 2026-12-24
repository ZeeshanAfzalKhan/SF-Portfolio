# 3D village portfolio

Zeeshan Afzal Khan's portfolio as a small cartoon village on an island. Each
building opens one part of the portfolio. Built with React 18, React Three Fiber 8,
drei 9, three.js 0.170 and @react-three/postprocessing. Every model, texture and
effect is made in code: there are no external models, textures or audio.

## Run it

```sh
npm install
npm run dev       # dev server on http://localhost:5173
npm test          # vitest, the whole suite
npm run build     # type-check, then build to dist/
npm run preview   # serve the build on http://localhost:4173
```

The build needs Node 18 or later.

### Building inside OneDrive

`vite build` can stall while it writes `dist/` inside a OneDrive-synced folder,
because OneDrive locks the files it is uploading. The build itself is fine. Either
build to a folder outside OneDrive:

```sh
npx vite build --outDir C:/temp/village-dist --emptyOutDir
npx vite preview --outDir C:/temp/village-dist
```

or stop OneDrive from syncing `dist/`. The default output stays `dist/`.

## Content

All content comes from `../portfolio_data.json`, the same file the live site uses,
one folder above this project. It is imported directly, never copied, so editing
that file updates the village and Quick View. The phone number and the unfinished
case-study areas in that file are never shown.

| Building | What it opens |
|---|---|
| The Keep | About: role, location, bio, current client projects, links and resume |
| Guild Hall | Experience: every role |
| Project Workshop | Projects: all of them in one building, one pennant each |
| Trophy Monument | Achievements |
| Messenger Post | Contact: a message form (emailed through Resend), email (mailto and copy), profiles and location |
| Salesforce Spire | Salesforce skills |
| Trailhead Lookout | Trailhead: rank, points, badges, trails, superbadges and any certifications |
| Web Forge | Web skills: MERN stack, languages, databases, tools |
| Library | Education |

The resume is `public/Zeeshan_Afzal_Khan_Resume.pdf`.

## URL parameters

| Parameter | Effect |
|---|---|
| `?autostart=1` | Skips the splash and starts the village straight away |
| `?select=<id>` | Opens a building at load: `keep`, `guild`, `workshop`, `monument`, `post`, `spire`, `lookout`, `forge`, `library` |
| `?quickview=1` | Opens Quick View, the plain-text version, at load |
| `?nowebgl=1` | Shows the no-WebGL fallback page even where WebGL works |
| `?debug=1` | Puts per-frame draw calls and triangles on `window.__renderStats` |

They combine, for example `?autostart=1&select=workshop`.

## Accessibility and fallbacks

- **Quick View** shows all the content as one plain page. It is always one click
  away: the HUD button, the panel header on phones, and an "Open Quick View" skip
  button that is the first Tab stop. Esc closes it, and focus goes back to where it was.
- **No WebGL**, or `?nowebgl=1`: Quick View is the whole page, and three.js is never
  downloaded.
- **Failures:** if the 3D chunk fails to load, WebGL can't start, or the WebGL context
  is lost during a visit, the village is replaced by the Quick View page.
- **Keyboard:** building labels are real buttons. The HUD dock lists every building.
  Panels close with Esc.
- **Reduced motion** (`prefers-reduced-motion`): no drop-in intro, no squash or
  sparkles, instant camera moves, and villagers stand still.
- Labels fade when a HUD control or the panel covers them, or when they would overlap
  the label of a nearer building. The hovered or selected building's label never fades
  for crowding, and a faded label comes back when it gets keyboard focus. That label can
  still sit under the HUD, so the dock is the reliable keyboard route to every building.
- If the WebGL context is lost during a visit (phones often drop it in background tabs),
  the Quick View page offers a "Reload the village" button.
- Rendering pauses while the tab is hidden or Quick View covers the village.
  Bloom and vignette are off on touch devices, and they switch off if the frame
  rate drops.

## Deploying

The build reads `../portfolio_data.json`, so it only works where that parent folder
exists. Deploy from a repository that holds both this folder and the JSON. The other
way is a prebuild step that copies the JSON in and points `src/data.ts` at the copy.

The build is static: `index.html` plus `assets/`. The main chunk holds React, the
content and Quick View, about 60 kB gzipped. three.js and the scene load as a separate
lazy chunk, about 300 kB gzipped.

## Before deploying

One decision is still open, plus the contact form's setup:

1. **Git and hosting home.** `3dportfolio/` sits outside the existing `portfolio/`
   repository and reads `../portfolio_data.json`. Should it become its own repository,
   or a folder inside `portfolio/`? A folder inside `portfolio/` would read
   `client/src/data/portfolio_data.json` instead.
2. **Contact form (Netlify + Resend).** The Messenger Post's form posts to `/api/contact`,
   which `public/_redirects` sends to the Netlify Function `netlify/functions/contact.ts`
   (the same function as the live site). On Netlify, set the site's base directory to this
   folder (`netlify.toml` sets the build command and `dist`), then add these environment
   variables under Project configuration → Environment variables:
   - `RESEND_API_KEY` (required): an API key from resend.com;
   - `CONTACT_TO` (required): where messages are delivered;
   - `RESEND_FROM` (optional): the sender, default `Portfolio Contact <onboarding@resend.dev>`.

   Never prefix them with `VITE_`, or the key would be bundled into the browser. Until
   they're set the form answers "The contact service is not configured yet." and offers
   "Send by email instead". To try it locally, copy `.env.example` to `.env` (git-ignored)
   and run `npx netlify dev`; plain `npm run dev` has no `/api`, so sending fails over to
   the email link.
