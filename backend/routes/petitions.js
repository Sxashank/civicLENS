const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const db = require('../db');
const { requireAuth } = require('./auth');

// GET all petitions
router.get('/', (req, res) => {
  const petitions = db.prepare('SELECT * FROM petitions ORDER BY created_at DESC').all();
  res.json({ petitions });
});

// GET petition by ID
router.get('/:id', (req, res) => {
  const petition = db.prepare('SELECT * FROM petitions WHERE id = ?').get(req.params.id);
  if (!petition) return res.status(404).json({ error: 'Petition not found' });
  res.json({ petition });
});

// POST new petition
router.post('/', requireAuth, (req, res) => {
  const { title, description, goal, issue_id } = req.body;
  if (!title || !description) return res.status(400).json({ error: 'Title and description required' });

  const id = uuidv4();
  db.prepare(`
    INSERT INTO petitions (id, title, description, goal, creator_id, creator_name, issue_id)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(id, title, description, goal || 500, req.user.id, req.user.name, issue_id || null);

  res.status(201).json({ success: true, id });
});

// PATCH sign a petition
router.patch('/:id/sign', requireAuth, (req, res) => {
  // simplified: allowing multiple signs currently, for a real app we'd need a signatures table to track user_id -> petition_id
  db.prepare('UPDATE petitions SET signatures = signatures + 1 WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

module.exports = router;
