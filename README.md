# 10SecondKey — Shop Key Dispatch MVP

A lightweight internal web app for shop key dispatch. Technicians request keys digitally; porters manage requests from a mounted iPad.

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

- **Technician** — Request keys (mobile-friendly)
- **Porter Board** — Full-screen dispatch board (iPad)

## Features

- **Technician Flow**: Enter vehicle (RO# or VIN), select/type name, tap Request Key. See status (Requested → In Transit → Delivered). Tap Return Key when done.
- **Porter Flow**: Three columns — Requested, In Transit, Checked Out. Tap card → tap action button to advance status. Cancel from Requested/In Transit if key never gets delivered.
- **Key Log**: Paper-style history of returned and cancelled requests.
- **Real-time**: Polling every 3 seconds; no manual refresh.

## Tech Stack

- Next.js 14 (App Router)
- Tailwind CSS
- SQLite (local `key_dispatch.db`)

## API

- `POST /api/requests` — Create request `{ vehicle_label, mechanic_name }`
- `GET /api/requests?status=active` — List active requests
- `GET /api/requests?status=history` — List returned + cancelled (for Key Log)
- `PATCH /api/requests/:id` — Update status `{ status }` (requested, in_transit, checked_out, returned, cancelled)

## Deploy to Railway

1. Push to GitHub and connect the repo to [Railway](https://railway.app).
2. Railway auto-detects Next.js — no extra config needed.
3. **Persist data**: Add a Volume in the Railway dashboard:
   - Mount path: `/data`
   - In Variables, set: `DATABASE_PATH=/data/key_dispatch.db`
4. Generate a URL in Settings → Domains.

**Note:** Without a volume, SQLite data resets on every deploy. For a quick pilot test that’s fine; for ongoing use, add the volume.
