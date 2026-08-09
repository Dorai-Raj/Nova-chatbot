/**
 * Charle — Express backend entry point.
 *
 * A small JSON API for authentication, chat history and the Gemini AI
 * integration. Runs on http://localhost:3001 by default.
 */

const express = require('express');
const authRouter = require('./auth');
const chatsRouter = require('./chats');
const geminiRouter = require('./gemini');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json({ limit: '1mb' }));

// Tiny request logger for development.
app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Health check — also tells the frontend whether Gemini is configured.
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    geminiConfigured: Boolean(process.env.GOOGLE_API_KEY),
  });
});

// Feature routers.
app.use('/api/auth', authRouter); // login / me / logout
app.use('/api/chats', chatsRouter); // chat history CRUD
app.use('/api', geminiRouter); // POST /api/chat

// Fallback for unknown routes.
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Central error handler — never leaks stack traces to the client.
app.use((err, _req, res, _next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Charle API listening on http://localhost:${PORT}`);
  console.log(
    process.env.GOOGLE_API_KEY
      ? 'Gemini API key: configured'
      : 'Gemini API key: MISSING (add it to server/.env)'
  );
});
