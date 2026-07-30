# StudyFlow — Study Dashboard

A modern, dark-themed full-stack productivity app for students to manage study
preparation: tasks, focused study time, goals, analytics, notes, and a rewards
system to stay consistent.

Built with **React + Vite + Tailwind CSS + Framer Motion** on the frontend and
**Node.js + Express + MongoDB (Mongoose)** on the backend.

## Features

- **Task management** — add / edit / delete, priorities, complete toggle, and
  one-click **carry-forward** of incomplete tasks to today.
- **Study timer** — start / pause / save sessions with full session history.
- **Focus mode** — a 25/5 Pomodoro timer with a minimal, distraction-free UI.
- **Dashboard** — total study hours, tasks completed, daily streak, and weekly
  performance at a glance.
- **Analytics** — line chart (study hours/day), bar chart (tasks/day), and an
  overall progress ring.
- **Goals** — daily and weekly targets (hours or tasks) with live progress.
- **Notes / PDFs** — upload PDFs, categorize by subject, and view them in-app.
- **Rewards** — points for completing tasks and studying, a level system, and
  consistency badges.
- **Reminders** — in-app + browser notifications for tasks due today.

## Project structure

```
study-dashboard/
├── client/   # React + Vite frontend
└── server/   # Express + MongoDB API
```

## Getting started

### Prerequisites
- Node.js 18+
- MongoDB (optional — see note below)

### Install
```bash
npm run install:all
```

### Configure the server
```bash
cp server/.env.example server/.env
```
> If `MONGO_URI` is left unset, the server automatically boots an **in-memory
> MongoDB**, so the app runs with zero database setup (great for demos/tests).
> Set `MONGO_URI` to persist data across restarts.

### Run (dev)
```bash
npm run dev
```
- Client: http://localhost:5173
- API: http://localhost:5000 (proxied under `/api` from the client)

### Build the frontend
```bash
npm run build
```

## API overview

| Method | Endpoint                    | Description                        |
| ------ | --------------------------- | ---------------------------------- |
| POST   | `/api/auth/register`        | Create account                     |
| POST   | `/api/auth/login`           | Log in                             |
| GET    | `/api/auth/me`              | Current user                       |
| GET/POST/PATCH/DELETE | `/api/tasks`     | Manage tasks                       |
| POST   | `/api/tasks/carry-forward`  | Carry incomplete tasks to today    |
| GET/POST | `/api/sessions`           | Study session history / record     |
| GET/POST/DELETE | `/api/goals`       | Goals with computed progress       |
| GET/POST/DELETE | `/api/notes`       | Upload / list / delete PDFs        |
| GET    | `/api/notes/:id/file`       | Stream a PDF inline                |
| GET    | `/api/dashboard/stats`      | Aggregated stats + chart data      |

Authentication uses JWT (sent as `Authorization: Bearer <token>`).
