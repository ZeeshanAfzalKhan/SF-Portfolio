# Zeeshan Afzal Khan — Portfolio

Personal portfolio for a Salesforce Developer (Apex, LWC, Flows, integrations) who also builds full-stack MERN apps.

Live site: https://zeeshanafzalkhandev.netlify.app

## Features

- Dark-first theme with a light mode toggle and themed scrollbar
- Hero with an animated Flow Builder-style diagram of a web app talking to Salesforce
- Sections: About, Skills (including Cross-Platform Integration), Experience, Projects, Contact
- Separate detail page for each project, with a back button
- Trailhead profile and stats
- Resume view and download (`Zeeshan_Afzal_Khan_Resume.pdf`)
- Contact form that emails messages through a Netlify Function and Resend, with validation and a honeypot field
- Link previews (Open Graph image) for WhatsApp, LinkedIn, Teams, Slack and X
- Responsive from small phones up to wide desktops; respects reduced-motion settings

## Tech stack

React 18, Vite 5, TypeScript, Tailwind CSS 3, Framer Motion, React Router 6, lucide-react. The contact form runs on a Netlify Function that sends email through the Resend API.

## Project structure

```
portfolio/
└── client/
    ├── netlify/functions/   # contact.ts: the contact form endpoint
    ├── public/              # favicon, preview image, resume PDF, _redirects
    └── src/
        ├── components/      # layout, sections, pages, ui
        └── data/            # portfolio_data.json + helpers that shape it
```

## Editing content

All site content lives in `client/src/data/portfolio_data.json`: bio, skills, experience, projects, Trailhead stats and links. The files `skills.ts`, `projects.ts`, `experience.ts` and `profile.ts` only shape that data for the components, so content changes don't need code changes.

To replace the resume, overwrite `client/public/Zeeshan_Afzal_Khan_Resume.pdf` and keep the same file name.

## Run locally

Requires Node.js 18 or newer.

```bash
cd client
npm install
npm run dev               # http://localhost:5173 (site only; the contact form won't send)
```

To test the contact form locally too, use the Netlify CLI, which runs the site and the function together and applies `_redirects`:

```bash
cd client
npx netlify dev           # http://localhost:8888
```

For local settings, copy `client/.env.example` to `client/.env` and fill it in; `netlify dev` loads it automatically. It can also use the variables from your Netlify site after `npx netlify link`. Don't prefix these variables with `VITE_`: Vite bundles `VITE_` variables into the browser code, which would expose the API key.

## Contact form

The form posts to `/api/contact`. `public/_redirects` sends that to `netlify/functions/contact.ts`, which validates the message and emails it through Resend's HTTPS API. Because the function runs on the same domain as the site, no CORS setup or API URL is needed.

### Environment variables (Netlify dashboard → Project configuration → Environment variables)

| Variable | Purpose |
| --- | --- |
| `RESEND_API_KEY` | Required. API key from resend.com |
| `CONTACT_TO` | Required. Address that receives contact form messages |
| `RESEND_FROM` | Optional sender (default `Portfolio Contact <onboarding@resend.dev>`) |

Without your own domain verified in Resend, its free plan only delivers to the email address your Resend account uses, so `CONTACT_TO` must be that address.

If the variables are missing, the function returns 503 and the form offers a "Send by email instead" (mailto) link.

`.env` files are git-ignored. Never commit them.

## Deploy (Netlify)

- Base directory: `client`
- Build command: `npm run build`
- Publish directory: `client/dist` (or `dist` if Netlify resolves it relative to the base directory)
- Functions directory: `client/netlify/functions` (Netlify's default for this base directory)
- Environment variables: the table above

`public/_redirects` routes `/api/*` to the functions and every other path to the React app, so project pages and refreshes work.

### Deployment checklist

- [ ] Set `RESEND_API_KEY` and `CONTACT_TO` in Netlify
- [ ] Push to GitHub and confirm no `.env` file is in the repo
- [ ] After the deploy, check Netlify → Logs → Functions lists `contact`
- [ ] Send a test message from the live contact form
- [ ] Open a project page directly by URL and refresh it to confirm routing works
