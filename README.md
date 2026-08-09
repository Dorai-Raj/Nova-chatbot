# Charle — AI Chatbot

A smart, efficient AI chatbot web app powered by the **Google Gemini API**.

- **Frontend:** React (Vite) + TailwindCSS
- **Backend:** Node.js + Express
- **Database:** SQLite (better-sqlite3)
- **AI:** Google Gemini via the official `@google/generative-ai` SDK

## Features

- **Login page** — lightweight identity: just a name + email (no passwords).
  Sessions persist in the browser via `localStorage`.
- **Main chat interface "Charle"** — clean, modern chat UI with a sidebar of
  past conversations grouped by date (Today / Yesterday / Previous 7 days /
  Older), a "New chat" button, and your name/email + logout at the bottom.
- **Chat history** — every conversation is saved per user in SQLite. Click a
  past chat to reload it, and rename or delete chats from the sidebar.
- **AI integration** — the backend sends the full recent conversation as
  context so Charle is context-aware, trims older messages once the context
  gets too long, and uses a system prompt defining Charle's persona.
- **Responsive** — works on mobile and desktop (collapsible sidebar).
- **Extras** — markdown-rendered AI replies, auto-scroll, typing indicator,
  and friendly error handling (e.g. when the API key is missing).

## Getting started

### 1. Install dependencies

```bash
# Backend
cd server
npm install

# Frontend (separate terminal)
cd client
npm install
```

### 2. Add your Gemini API key

Open `server/.env` and paste your key (get one free at
https://aistudio.google.com/app/apikey):

```env
GOOGLE_API_KEY="your-key-here"
```

Optionally change the model used by Charle (default: `gemini-3.6-flash`):

```env
GEMINI_MODEL=gemini-3.6-flash
```

### 3. Run it locally

```bash
# Terminal 1 — backend (port 3001)
cd server
npm run dev

# Terminal 2 — frontend (port 5173)
cd client
npm run dev
```

Open **http://localhost:5173** and log in with your name and email.
The Vite dev server proxies `/api` calls to the Express backend, so no CORS
configuration is needed.

## Project structure

```
charle-chatbot/
├── client/                 React (Vite) + TailwindCSS frontend
│   ├── src/
│   │   ├── App.jsx         session, chat state, orchestration
│   │   ├── api.js          API client (auth, chats, chat)
│   │   └── components/     Login, Sidebar, ChatPanel, MessageBubble, ...
│   └── vite.config.js      dev proxy /api → localhost:3001
├── server/                 Express backend
│   ├── src/
│   │   ├── index.js        entry point + routes
│   │   ├── db.js           SQLite schema (users, sessions, chats, messages)
│   │   ├── auth.js         email-based login + session tokens
│   │   ├── chats.js        chat history CRUD
│   │   └── gemini.js       POST /api/chat (context + Gemini call)
│   └── .env                GOOGLE_API_KEY lives here
└── README.md
```

## API overview

| Method | Route             | Purpose                                   |
| ------ | ----------------- | ----------------------------------------- |
| POST   | `/api/auth/login` | Login / signup with name + email          |
| GET    | `/api/auth/me`    | Validate stored token                     |
| POST   | `/api/auth/logout`| End the session                           |
| GET    | `/api/chats`      | List the user's conversations             |
| POST   | `/api/chats`      | Create a new conversation                 |
| GET    | `/api/chats/:id`  | Load a full conversation                  |
| PATCH  | `/api/chats/:id`  | Rename a conversation                     |
| DELETE | `/api/chats/:id`  | Delete a conversation                     |
| POST   | `/api/chat`       | Send a message, get Charle's reply        |

## How the AI context works

When you send a message the backend:

1. Saves your message to SQLite.
2. Loads the whole conversation and keeps the most recent **24 messages**
   (≈ 12 exchanges), dropping older ones when the context exceeds a
   ~12k character budget — so Charle stays coherent **and** fast.
3. Sends the trimmed history plus Charle's persona system prompt to Gemini
   (`gemini-3.6-flash` by default).
4. Stores the reply and returns it to the frontend.

## Notes

- The SQLite database is created automatically at `server/data/charle.db`
  on first run.
- If the Gemini API key is missing, the UI shows a friendly message instead
  of crashing.
