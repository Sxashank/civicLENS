const express = require('express');
const router = express.Router();
const db = require('../db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');

const JWT_SECRET = process.env.JWT_SECRET || 'civiclens_secret_2026';

// Register
router.post('/register', async (req, res) => {
  const { name, email, password, role, zone } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: 'Missing fields' });

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) return res.status(409).json({ error: 'Email already registered' });

  const hash = await bcrypt.hash(password, 10);
  const id = uuidv4();
  db.prepare('INSERT INTO users (id, name, email, password_hash, role, zone) VALUES (?,?,?,?,?,?)')
    .run(id, name, email, hash, role || 'citizen', zone || null);

  const user = db.prepare('SELECT id, name, email, role, trust_points, zone FROM users WHERE id = ?').get(id);
  const token = jwt.sign({ id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
  res.status(201).json({ user, token });
});

// Login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });

  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

  const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
  const { password_hash, ...safeUser } = user;
  res.json({ user: safeUser, token });
});

// Get me
router.get('/me', requireAuth, (req, res) => {
  const user = db.prepare('SELECT id, name, email, role, trust_points, zone, created_at FROM users WHERE id = ?').get(req.user.id);
  res.json(user);
});

// All users (admin only)
router.get('/', requireAuth, requireRole('admin', 'cityhead'), (req, res) => {
  const users = db.prepare('SELECT id, name, email, role, trust_points, zone, created_at FROM users ORDER BY trust_points DESC').all();
  res.json(users);
});

// Middleware
function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: 'No token' });
  try {
    const payload = jwt.verify(authHeader.split(' ')[1], JWT_SECRET);
    const userExists = db.prepare('SELECT id FROM users WHERE id = ?').get(payload.id);
    if (!userExists) return res.status(401).json({ error: 'User no longer exists. Please re-login.' });
    req.user = payload;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) return res.status(403).json({ error: 'Forbidden' });
    next();
  };
}

module.exports = router;
module.exports.requireAuth = requireAuth;
module.exports.requireRole = requireRole;
