/**
 * Authentication routes + middleware.
 *
 * Charle uses a lightweight identity system: a name and an email are enough
 * to log in (no password). The email acts as the unique user id, and a
 * random session token is returned to the client to keep the login alive.
 */

const crypto = require('crypto');
const express = require('express');
const db = require('./db');

const router = express.Router();

const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30; // sessions last 30 days
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const nowIso = () => new Date().toISOString();

/**
 * Express middleware: reads `Authorization: Bearer <token>` and attaches
 * the logged-in user to `req.user`. Returns 401 otherwise.
 */
function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: 'Missing auth token' });
  }

  const row = db
    .prepare(
      `SELECT s.expires_at AS expires_at,
              u.id AS id, u.name AS name, u.email AS email
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token = ?`
    )
    .get(token);

  if (!row) {
    return res.status(401).json({ error: 'Invalid or expired session' });
  }

  if (new Date(row.expires_at).getTime() < Date.now()) {
    db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
    return res.status(401).json({ error: 'Session expired' });
  }

  req.user = { id: row.id, name: row.name, email: row.email };
  req.sessionToken = token;
  next();
}

/**
 * POST /api/auth/login
 * Body: { name, email }
 * Creates the user on first login, then issues a fresh session token.
 */
router.post('/login', (req, res) => {
  const name = String(req.body.name || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();

  if (!name) {
    return res.status(400).json({ error: 'Please provide your name.' });
  }
  if (!EMAIL_RE.test(email)) {
    return res.status(400).json({ error: 'Please provide a valid email address.' });
  }

  // Find the user by email, or create them on first login.
  let user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (user) {
    // Keep the stored name in sync with the latest login.
    db.prepare('UPDATE users SET name = ? WHERE id = ?').run(name, user.id);
  } else {
    user = { id: crypto.randomUUID(), name, email, created_at: nowIso() };
    db.prepare('INSERT INTO users (id, name, email, created_at) VALUES (?, ?, ?, ?)').run(
      user.id,
      user.name,
      user.email,
      user.created_at
    );
  }

  // Issue the session token the client persists in localStorage.
  const token = crypto.randomBytes(32).toString('hex');
  db.prepare('INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)').run(
    token,
    user.id,
    new Date(Date.now() + SESSION_TTL_MS).toISOString()
  );

  res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email },
  });
});

/** GET /api/auth/me — validates a stored token when the app reloads. */
router.get('/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});

/** POST /api/auth/logout — destroys the session server-side. */
router.post('/logout', requireAuth, (req, res) => {
  db.prepare('DELETE FROM sessions WHERE token = ?').run(req.sessionToken);
  res.json({ ok: true });
});

module.exports = router;
module.exports.requireAuth = requireAuth;
