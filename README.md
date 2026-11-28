# SocialPilot — Social Media Automation (MERN)

Manage and schedule social media content from one dashboard.

| Requirement | Where it lives |
|---|---|
| Content calendar | `client/src/pages/CalendarPage.jsx` |
| Scheduled post publishing | `server/services/scheduler.js` (node-cron, runs every minute) + `publisher.js` |
| AI caption generation | `server/services/captions.js` + `POST /api/ai/caption` |
| Engagement analytics | `server/routes/analytics.js` + `client/src/pages/Analytics.jsx` (Recharts) |
| Landing page | `client/src/pages/Landing.jsx` |

**Stack:** MongoDB + Mongoose · Express + Node.js · React 18 (Vite) · Recharts · JWT auth

## Quick start

Requirements: Node 18+ and MongoDB running locally (or a MongoDB Atlas URI).

```bash
# 1. install everything
npm run install-all

# 2. configure the API
cp server/.env.example server/.env      # then edit JWT_SECRET (and MONGO_URI if needed)

# 3. (optional) load demo data: 60 days of published posts, upcoming posts, drafts
npm run seed                            # demo@socialpilot.app / Demo@1234

# 4. run API (http://localhost:5000) and web app (http://localhost:5173) together
npm run dev
```

Open http://localhost:5173. Use **Try the demo** on the sign-in page after seeding.

## Production (single server)

```bash
npm run build     # builds client/dist
npm start         # Express serves the API and the built React app on PORT
```

## Project structure

```
socialpilot/
├── server/
│   ├── server.js            app setup, routes, scheduler start
│   ├── seed.js              demo data
│   ├── models/              User, Post (with per-platform metrics)
│   ├── routes/              auth, posts, analytics, ai
│   ├── services/            scheduler, publisher, captions
│   └── middleware/auth.js   JWT guard
└── client/src/
    ├── pages/               Landing, AuthPage, Overview, CalendarPage, Posts, Analytics
    ├── components/          DashboardLayout, PostModal, PostItem, StatCard, Plats
    ├── context/             Auth, Toast, Composer
    └── index.css            design tokens + responsive layout (mobile / tablet / desktop)
```

## API

All routes except `/auth/*` need `Authorization: Bearer <token>`.

| Method | Route | Purpose |
|---|---|---|
| POST | `/api/auth/register` · `/api/auth/login` | Create account / sign in |
| GET | `/api/auth/me` | Current user |
| GET | `/api/posts?status=&from=&to=` | List posts |
| POST | `/api/posts` | Create draft or scheduled post |
| PUT | `/api/posts/:id` | Edit (not allowed once published) |
| POST | `/api/posts/:id/publish` | Publish immediately |
| DELETE | `/api/posts/:id` | Delete |
| GET | `/api/analytics/summary?days=30&tzOffset=` | Totals, trends, platform split, best hours, top posts |
| POST | `/api/ai/caption` | `{ topic, tone, platform }` → 3 captions |

## How automation works

1. A post saved as `scheduled` has a `scheduledAt` time.
2. `node-cron` runs every minute. Due posts are claimed atomically (`scheduled` → `publishing`) so two server instances never double-post.
3. `publisher.js` sends the post to each platform and stores per-platform metrics, then marks it `published` (or `failed` with an error message).

## Going live with real networks (next steps)

* `publishToPlatform()` in `server/services/publisher.js` is a **simulation** and engagement numbers are generated. Replace it with real calls to the X API, Meta Graph API (Facebook/Instagram) and LinkedIn API, and add an OAuth "connect account" flow that stores tokens per user.
* Replace simulated metrics with a job that fetches real insights from each network.

## AI captions

With no key set, captions come from built-in tone templates so the feature always works. To use a real model, set `ANTHROPIC_API_KEY` (and optionally `AI_MODEL`) in `server/.env`. The server falls back to templates if the API call fails.

## Responsive design

* **Desktop (≥1025px):** fixed sidebar, 4-column stats, calendar with a day-agenda panel beside it.
* **Tablet (641–1024px):** off-canvas sidebar menu, 2-column stats, stacked panels.
* **Mobile (≤640px):** compact calendar with status dots, bottom-sheet post editor, single-column layout.
