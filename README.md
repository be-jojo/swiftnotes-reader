# SwiftNotes Reader

SwiftNotes Reader is a real product-oriented web app for importing text or webpages, speed reading them, and saving persistent highlights and notes.

## Folder Structure

```text
swiftnotes-reader/
  frontend/
    app/
      page.tsx
      reader/page.tsx
    components/
    lib/
    store/
  backend/
    src/
      controllers/
      repositories/
      routes/
      services/
  docs/
```

## Workspace Structure

- `frontend/` Next.js product UI
- `backend/` Express API
- `docs/schema.sql` PostgreSQL schema

## Core Features Implemented

- Product-first homepage tool interface
- Paste text import
- URL import with article extraction through backend API
- PDF upload through backend API
- Reader with WPM, chunk size, play/pause, skip, focus letter, and progress
- Token-based highlights with color
- Notes/comments side panel
- Persistent local document state in the frontend
- Backend REST endpoints for documents, import, highlights, and comments

## Setup

### Frontend

```bash
cd frontend
pnpm install
pnpm dev
```

### Backend

```bash
cd backend
pnpm install
pnpm dev
```

## Run

- Frontend: `http://127.0.0.1:3001`
- Backend: `http://127.0.0.1:4000`

If the backend is not running, the frontend still works using local persisted storage for product exploration.
