/**
 * Chat history CRUD routes.
 *
 * Every conversation belongs to exactly one user; all routes below are
 * protected by requireAuth and scope every lookup to req.user.id so users
 * can never see or touch another user's chats.
 */

const crypto = require('crypto');
const express = require('express');
const db = require('./db');
const { requireAuth } = require('./auth');

const router = express.Router();
router.use(requireAuth);

const nowIso = () => new Date().toISOString();
const MAX_TITLE_LENGTH = 80;

/** Look up a chat only if it belongs to the given user. */
function getOwnedChat(userId, chatId) {
  return db
    .prepare('SELECT * FROM chats WHERE id = ? AND user_id = ?')
    .get(chatId, userId);
}

/** GET /api/chats — the sidebar listing, newest conversation first. */
router.get('/', (req, res) => {
  const chats = db
    .prepare(
      `SELECT id, title, created_at, updated_at
       FROM chats
       WHERE user_id = ?
       ORDER BY updated_at DESC`
    )
    .all(req.user.id);
  res.json({ chats });
});

/** POST /api/chats — starts a new conversation. */
router.post('/', (req, res) => {
  const title =
    String(req.body.title || '').trim().slice(0, MAX_TITLE_LENGTH) || 'New Chat';
  const chat = {
    id: crypto.randomUUID(),
    title,
    created_at: nowIso(),
    updated_at: nowIso(),
  };

  db.prepare(
    'INSERT INTO chats (id, user_id, title, created_at, updated_at) VALUES (?, ?, ?, ?, ?)'
  ).run(chat.id, req.user.id, chat.title, chat.created_at, chat.updated_at);

  res.json({ chat });
});

/** GET /api/chats/:id — full conversation, messages in chronological order. */
router.get('/:id', (req, res) => {
  const chat = getOwnedChat(req.user.id, req.params.id);
  if (!chat) return res.status(404).json({ error: 'Chat not found' });

  const messages = db
    .prepare(
      `SELECT id, role, content, created_at
       FROM messages
       WHERE chat_id = ?
       ORDER BY created_at, rowid`
    )
    .all(chat.id);

  res.json({ chat, messages });
});

/** PATCH /api/chats/:id — rename a conversation. */
router.patch('/:id', (req, res) => {
  const chat = getOwnedChat(req.user.id, req.params.id);
  if (!chat) return res.status(404).json({ error: 'Chat not found' });

  const title = String(req.body.title || '').trim().slice(0, MAX_TITLE_LENGTH);
  if (!title) return res.status(400).json({ error: 'Title cannot be empty' });

  db.prepare('UPDATE chats SET title = ?, updated_at = ? WHERE id = ?').run(
    title,
    nowIso(),
    chat.id
  );

  res.json({ chat: { ...chat, title } });
});

/** DELETE /api/chats/:id — messages are removed by the foreign key cascade. */
router.delete('/:id', (req, res) => {
  const chat = getOwnedChat(req.user.id, req.params.id);
  if (!chat) return res.status(404).json({ error: 'Chat not found' });

  db.prepare('DELETE FROM chats WHERE id = ?').run(chat.id);
  res.json({ ok: true });
});

module.exports = router;
