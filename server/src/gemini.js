/**
 * Gemini AI integration.
 *
 * POST /api/chat is the core AI route:
 *  1. Persists the user's message,
 *  2. Loads the full conversation from SQLite,
 *  3. Trims it down to a sensible budget so replies stay fast + cheap,
 *  4. Calls the Gemini API with the conversation as context,
 *  5. Stores the assistant reply and returns it.
 *
 * The model name can be overridden via the GEMINI_MODEL env var.
 */

const crypto = require('crypto');
const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const db = require('./db');
const { requireAuth } = require('./auth');

const router = express.Router();

const MODEL_NAME = process.env.GEMINI_MODEL || 'gemini-3.6-flash';
const MAX_MESSAGE_LENGTH = 4000;
const nowIso = () => new Date().toISOString();

/** Charle's persona — sent to Gemini as the system instruction. */
function buildSystemPrompt(user) {
  return [
    "You are Charle, a helpful, friendly, and knowledgeable AI assistant.",
    "Guidelines:",
    "- Keep answers clear and concise; prefer short paragraphs, bullets and code blocks over walls of text.",
    "- Be warm and conversational, but never overly verbose or sycophantic.",
    "- Use markdown formatting (bold, lists, code blocks, headings) to make answers easy to read.",
    "- If you don't know something, say so instead of guessing.",
    `- Answer in the same language the user writes in.`,
    `You are chatting with ${user.name} (email: ${user.email}).`,
  ].join('\n');
}

// ---------------------------------------------------------------------------
// Context management ("smart + efficient"): we send the most recent messages
// only. Older ones are dropped first, so context never grows without bound.
// ---------------------------------------------------------------------------

const MAX_HISTORY_MESSAGES = 24; // last 24 messages ≈ 12 exchanges
const MAX_CONTEXT_CHARS = 12000; // rough character budget for the request

/**
 * Keep the tail of the conversation that fits the budget.
 * Always keeps at least the final user message.
 */
function trimHistory(messages) {
  let history = messages.slice(-MAX_HISTORY_MESSAGES);
  let total = history.reduce((sum, m) => sum + m.content.length, 0);

  while (history.length > 1 && total > MAX_CONTEXT_CHARS) {
    total -= history.shift().content.length;
  }
  return history;
}

/** Convert stored messages to the format Gemini's startChat expects. */
function toGeminiHistory(messages) {
  return messages.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }));
}

/**
 * Ask Gemini for a reply.
 * `history` is the conversation up to (not including) the latest prompt,
 * which is passed via sendMessage() so Gemini treats it as the user turn.
 */
async function generateReply(history, prompt, user) {
  const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);
  const model = genAI.getGenerativeModel({ model: MODEL_NAME });

  const chatSession = model.startChat({
    systemInstruction: buildSystemPrompt(user),
    history,
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 2048,
    },
  });

  const result = await chatSession.sendMessage(prompt);
  return result.response.text();
}

/**
 * POST /api/chat
 * Body: { chatId, message }
 * Response: { reply }
 */
router.post('/chat', requireAuth, async (req, res) => {
  try {
    const { chatId, message } = req.body || {};
    const text =
      typeof message === 'string' ? message.trim().slice(0, MAX_MESSAGE_LENGTH) : '';

    if (!text) {
      return res.status(400).json({ error: 'Message cannot be empty' });
    }

    // The chat must exist and belong to the logged-in user.
    const chat = db
      .prepare('SELECT * FROM chats WHERE id = ? AND user_id = ?')
      .get(chatId, req.user.id);
    if (!chat) {
      return res.status(404).json({ error: 'Chat not found' });
    }

    // Friendly failure when the API key hasn't been configured yet.
    if (!process.env.GOOGLE_API_KEY) {
      return res.status(503).json({
        error: 'SERVER_NOT_CONFIGURED',
        message:
          'Charle has no Gemini API key yet. Add GOOGLE_API_KEY to server/.env and restart the server.',
      });
    }

    // 1. Persist the user's message.
    const userMessageId = crypto.randomUUID();
    db.prepare(
      'INSERT INTO messages (id, chat_id, role, content, created_at) VALUES (?, ?, ?, ?, ?)'
    ).run(userMessageId, chat.id, 'user', text, nowIso());

    // 2. Load the conversation, trim it, and turn it into Gemini history.
    const rows = db
      .prepare(
        `SELECT id, role, content, created_at
         FROM messages WHERE chat_id = ? ORDER BY created_at, rowid`
      )
      .all(chat.id);
    const trimmed = trimHistory(rows);
    const geminiHistory = toGeminiHistory(trimmed.slice(0, -1));
    const prompt = trimmed[trimmed.length - 1].content;

    // 3. Call Gemini.
    let reply;
    try {
      reply = await generateReply(geminiHistory, prompt, req.user);
    } catch (err) {
      // Roll back the user message so the DB stays consistent with the UI.
      db.prepare('DELETE FROM messages WHERE id = ?').run(userMessageId);
      console.error('Gemini request failed:', err.message);
      return res.status(502).json({
        error: 'Gemini request failed. Please try again in a moment.',
      });
    }

    // 4. Store the assistant reply and bump the chat's activity time.
    db.prepare(
      'INSERT INTO messages (id, chat_id, role, content, created_at) VALUES (?, ?, ?, ?, ?)'
    ).run(crypto.randomUUID(), chat.id, 'assistant', reply, nowIso());
    db.prepare('UPDATE chats SET updated_at = ? WHERE id = ?').run(nowIso(), chat.id);

    res.json({ reply });
  } catch (err) {
    console.error('POST /api/chat error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
