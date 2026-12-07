# Study Tracker — Frontend

A React (Vite + Tailwind) frontend for your FastAPI **Student Study Tracker API**.
Covers authentication, Subjects, Goals, Tasks, Study Sessions (with a live
timer), Reminders, and an analytics Dashboard.

## 1. Install

```bash
cd study-tracker-frontend
npm install
```

## 2. Point it at your backend

Copy the example env file and adjust if your API isn't on the default port:

```bash
cp .env.example .env
```

```
VITE_API_BASE_URL=http://localhost:8000
```

## 3. ⚠️ Enable CORS on the backend first

Your FastAPI app (`app/main.py`) doesn't currently have CORS middleware, so the
browser will block every request from the Vite dev server (`localhost:5173`)
to the API (`localhost:8000`) until you add it. In `app/main.py`, right after
`app = FastAPI(...)`, add:

```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # add your deployed frontend URL too
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

Restart `uvicorn` after adding this.

## 4. Run

```bash
npm run dev
```

Visit `http://localhost:5173`. Register an account, then sign in.

## Project structure

```
src/
  api/          one file per backend resource (axios calls only, no UI)
  context/      AuthContext (JWT + current user) and ToastContext (notifications)
  components/   shared UI building blocks (Modal, ConfirmDialog, Layout, ui.jsx primitives)
  pages/        one page per route
  utils/        date/time formatting + small shared constants
```

## Notes on how this maps to your API

- **Auth**: `/user/login` expects classic form-encoded data (your backend
  uses `OAuth2PasswordRequestForm`), so the frontend posts a
  `URLSearchParams` body rather than JSON for that one request. The JWT is
  stored in `localStorage` and attached as `Authorization: Bearer <token>` to
  every other request via an axios interceptor. A `401` response anywhere
  automatically logs the user out and redirects to `/login`.
- **Register**: your `UserSchema` names the plain-password field
  `hashed_password` (the API hashes it server-side) and requires `is_active`
  with no default — the frontend sends `is_active: true` automatically so you
  don't need to think about it.
- **Subjects**: the frontend only ever uses `PATCH /subject/{id}` for edits.
  There's also a `PUT /subject/` endpoint in your backend, but it takes
  `subject_id` as a query param and writes every field verbatim (turning any
  field you don't pass into `NULL`), so it's unsafe for a partial edit form
  and isn't used here.
- **Goals**: `GoalUpdateSchema` doesn't expose `completion_status`, so there's
  no way to mark a goal "done" directly through the API. The Goals page shows
  progress instead, computed client-side from how many of a goal's tasks are
  completed.
- **Tasks**: fully editable, including `completion_status`, which the Tasks
  page toggles with a single click (optimistic UI, rolled back on error).
- **Study Sessions**: starting a session creates a row with `start_time` set
  and no `end_time`; stopping it `PATCH`es that same row with `end_time` and
  a computed `duration_minutes`. On load, the page treats whichever session
  has no `end_time` as "in progress" and resumes the live timer — so a page
  refresh won't lose your running session. You can also log a session
  manually with explicit start/end times.
- **Reminders**: tied to a task (required by the backend). `is_sent` is
  read-only in the UI since `ReminderUpdateSchema` doesn't let you set it —
  presumably a background job on the backend would flip it when a
  notification goes out, but no such job exists yet in this codebase.
- **List endpoints have no server-side filters** — e.g. `GET /goal/` always
  returns *all* of your goals, `GET /task/` *all* your tasks, etc. The
  frontend fetches the full collections it needs and does the joining /
  filtering (subject → goals → tasks, "tasks for this subject", progress
  bars, the analytics chart) on the client.

## Build for production

```bash
npm run build
```

Outputs static files to `dist/`. Serve them with any static host, and set
`VITE_API_BASE_URL` (at build time) to your deployed API's URL. Remember to
add that deployed frontend origin to the backend's `allow_origins` list too.
