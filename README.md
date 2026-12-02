# Zeeshan Afzal Khan — Portfolio

Single-page portfolio for a Salesforce Developer & MERN Full-Stack Engineer.

- **client/** — React 18 + Vite + TypeScript, Tailwind CSS, Framer Motion, Lucide icons
- **server/** — Node.js + Express API with one route, `POST /api/contact`, that validates input and emails it via nodemailer

## Editing content

All content comes from `client/src/data/portfolio_data.json`. The files `skills.ts`, `projects.ts`, `experience.ts` and `profile.ts` only shape that data for the components.

Any value that starts with `TODO` shows on the site as a visible amber placeholder. Replace it with real content and the placeholder disappears.

Open TODOs:
- `experience[0].bullets`: what you built or delivered on the Ashiana, Fujifilm and PVR Cinemas projects
- `projects[].liveDemo`, `problem`, `outcome`
- `achievementAreasForCaseStudies`: two areas have `realExampleProvided: false` and show as "coming soon" cards
- Problem/outcome for the Automation & Modernization case study: in `client/src/data/projects.ts`

## Run locally

```bash
# terminal 1: API
cd server
cp .env.example .env      # fill in SMTP settings
npm install
npm run dev               # http://localhost:5000

# terminal 2: site
cd client
npm install
npm run dev               # http://localhost:5173 (proxies /api to :5000)
```

Without SMTP settings the API returns 503, and the form offers a "Send by email instead" (mailto) link.

## Deploy

**Frontend (Netlify or Vercel)**
- Base directory `client`, build command `npm run build`, publish directory `client/dist`
- Environment variable: `VITE_API_URL=https://<your-api>.onrender.com`
- `public/_redirects` already sends unknown paths to the SPA, so the 404 page works on Netlify

**Backend (Render or Railway)**
- Root directory `server`, build command `npm install && npm run build`, start command `npm start`
- Environment variables: everything in `.env.example`. Set `CORS_ORIGIN` to your live site URL

**Checklist**
- [ ] Fill in TODOs in `portfolio_data.json` and add the resume PDF
- [ ] Create a Gmail App Password (or other SMTP) and set the server env vars
- [ ] Deploy the server, then check `GET /api/health` returns `{"ok":true}`
- [ ] Set `VITE_API_URL` on the frontend host and redeploy
- [ ] Send a test message from the live site
- [ ] Run Lighthouse (accessibility and performance) in both themes
