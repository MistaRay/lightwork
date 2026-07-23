# Lightwork

Semi-automated job application assistant. Your accounts stay safe: nothing here logs in for you or submits anything on your behalf. It does the grunt work — discovering jobs, filling forms, and tracking applications — while you review and hit submit.

## What's inside

| Package | What it does |
| --- | --- |
| `packages/server` | Local API on `http://localhost:4477`. Stores your profile, application tracker, and job queue in `data/db.json`. Discovers jobs from public Greenhouse / Lever / Ashby endpoints (read-only, no login, no ban risk). |
| `packages/dashboard` | React dashboard on `http://localhost:5173`. Job queue, application tracker, profile editor, and company watchlist. |
| `packages/extension` | Chrome extension (Manifest V3). One click fills application forms from your profile and adds jobs to your tracker. Works on Greenhouse, Lever, and Ashby out of the box, with a generic fallback for other sites. |
| `packages/shared` | TypeScript types shared by everything. |

## Getting started

Requires Node.js 18+.

```bash
npm install

# start the server + dashboard
npm run dev
```

Then open [http://localhost:5173](http://localhost:5173):

1. **Profile tab** — fill in your details and answers to common questions. This is what the extension uses to autofill.
2. **Sources tab** — add companies you want to watch (their ATS + board slug, e.g. Greenhouse + `stripe`).
3. **Queue tab** — hit "Refresh jobs" to pull fresh postings. Track or dismiss each one.
4. **Tracker tab** — every application with its status: saved, applied, interviewing, offer, rejected.

### Loading the extension

```bash
npm run build:extension
```

Then in Chrome: `chrome://extensions` → enable **Developer mode** → **Load unpacked** → select `packages/extension/dist`.

On any job application page, click the Lightwork icon:

- **Autofill this page** fills every field it can match from your profile. Review, complete what's missing, and submit yourself.
- **Track this application** adds the page to your tracker as "applied".

The server must be running (`npm run dev`) for the extension to reach your profile.

## Design constraints (on purpose)

- **No login automation, no auto-submit.** You are always the one pressing the button. That's what keeps your accounts un-bannable.
- **Discovery only touches public endpoints** (the same JSON that powers public job boards), never your logged-in sessions.
- Data lives locally in `data/db.json` — nothing leaves your machine.

## Roadmap ideas

- Resume file attach in autofill (via DataTransfer)
- LLM-tailored cover letter drafts per job
- More ATS adapters (Workday, SmartRecruiters)
- Scheduled discovery + desktop notifications
