# Zeeshan Afzal Khan — Portfolio

Personal portfolio for a Salesforce Developer (Apex, LWC, Flows, integrations) who also builds full-stack MERN apps.

Live site: https://zeeshanafzalkhan.netlify.app

## Features

- Dark-first theme with a light mode toggle and themed scrollbar
- Hero with an animated Flow Builder-style diagram of a web app talking to Salesforce
- Sections: About, Skills (including Cross-Platform Integration), Experience, Projects, Contact
- Separate detail page for each project, with a back button
- Trailhead profile and stats
- Resume view and download (`Zeeshan_Afzal_Khan_Resume.pdf`)
- Contact form backed by an Express API that sends email through nodemailer, with rate limiting and a honeypot field
- Responsive from small phones up to wide desktops; respects reduced-motion settings

## Tech stack

| Part | Stack |
| --- | --- |
| `client/` | React 18, Vite 5, TypeScript, Tailwind CSS 3, Framer Motion, React Router 6, lucide-react |
| `server/` | Node.js, Express, TypeScript, nodemailer, express-rate-limit, cors, dotenv |

## Project structure

```
portfolio/
├── client/                  # Front end (static site)
│   ├── public/              # favicon, resume PDF, Netlify _redirects
│   └── src/
│       ├── components/      # layout, sections, pages, ui
│       └── data/            # portfolio_data.json + helpers that shape it
└── server/                  # Contact API
    └── src/                 # server.ts, routes/, middleware/
```

## Editing content

All site content lives in `client/src/data/portfolio_data.json`: bio, skills, experience, projects, Trailhead stats and links. The files `skills.ts`, `projects.ts`, `experience.ts` and `profile.ts` only shape that data for the components, so content changes don't need code changes.

To replace the resume, overwrite `client/public/Zeeshan_Afzal_Khan_Resume.pdf` and keep the same file name.

## Run locally

Requires Node.js 18 or newer.

```bash
# Terminal 1: API
cd server
cp .env.example .env      # then fill in the SMTP settings
npm install
npm run dev               # http://localhost:5000

# Terminal 2: site
cd client
npm install
npm run dev               # http://localhost:5173 (proxies /api to :5000)
```

If SMTP isn't configured, the API returns 503 and the form offers a "Send by email instead" (mailto) link.

### Environment variables (`server/.env`)

| Variable | Purpose |
| --- | --- |
| `PORT` | API port (default `5000`; most hosts set this for you) |
| `CORS_ORIGIN` | Comma-separated list of allowed front-end origins, e.g. `https://zeeshanafzalkhan.netlify.app` |
| `SMTP_HOST`, `SMTP_PORT` | SMTP server, e.g. `smtp.gmail.com` and `465` |
| `SMTP_USER`, `SMTP_PASS` | SMTP login. For Gmail, use a 16-character App Password, not your normal password |
| `CONTACT_TO` | Address that receives contact form messages |
| `RESEND_API_KEY` | Optional. Sends through Resend's HTTPS API instead of SMTP; required on Render's free plan, which blocks SMTP ports |
| `RESEND_FROM` | Optional sender for Resend (default `Portfolio Contact <onboarding@resend.dev>`) |

Front end (`client`), production only:

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | Public URL of the deployed API, e.g. `https://your-api.onrender.com` (no trailing slash) |

`.env` files are git-ignored. Never commit them.

## Deploy

The front end and the API are deployed separately from this repository. Deploy the API first so you have its URL for the front end.

### 1. API (Render, Railway or similar)

- Root directory: `server`
- Build command: `npm install && npm run build`
- Start command: `npm start`
- Environment variables: everything from the table above. Set `CORS_ORIGIN` to your live site URL.
- Check that `GET https://<your-api>/api/health` returns `{"ok":true}`.

On a free Render plan the API sleeps when idle, so the first contact message after a quiet period can take a little longer to send.

### 2. Front end (Netlify or Vercel)

- Base directory: `client`
- Build command: `npm run build`
- Publish directory: `client/dist` (or `dist` if the host resolves it relative to the base directory)
- Environment variable: `VITE_API_URL=https://<your-api>`
- `client/public/_redirects` sends every path to the app, so project pages and refreshes work on Netlify. On Vercel, add an equivalent rewrite to `index.html`.

### Deployment checklist

- [ ] Push to GitHub and confirm `server/.env` is not in the repo
- [ ] Deploy the API with its environment variables and check `/api/health`
- [ ] Deploy the front end with `VITE_API_URL` set
- [ ] Add the live site URL to `CORS_ORIGIN` on the API and redeploy it
- [ ] Send a test message from the live contact form
- [ ] Open a project page directly by URL and refresh it to confirm routing works
