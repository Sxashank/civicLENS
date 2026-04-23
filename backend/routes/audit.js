const express = require('express');
const router = express.Router();
const db = require('../db');
const { requireAuth, requireRole } = require('./auth');

// GET audit log (admin only)
router.get('/', requireAuth, requireRole('admin', 'zoneadmin', 'cityhead'), (req, res) => {
  const { issue_id, limit = 50 } = req.query;
  let query = 'SELECT * FROM audit_log';
  const params = [];
  if (issue_id) { query += ' WHERE issue_id = ?'; params.push(issue_id); }
  query += ' ORDER BY created_at DESC LIMIT ?';
  params.push(parseInt(limit));
  res.json(db.prepare(query).all(...params));
});

module.exports = router;
