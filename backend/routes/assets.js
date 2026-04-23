const express = require('express');
const router = express.Router();
const db = require('../db');
const { v4: uuidv4 } = require('uuid');

// Get all assets with assigned team info
router.get('/', (req, res) => {
  try {
    const assets = db.prepare(`
      SELECT a.*, w.name as leader_name, w.phone as leader_phone 
      FROM assets a 
      LEFT JOIN workforce w ON a.assigned_team_id = w.id
    `).all();
    res.json(assets);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch assets' });
  }
});

// Update asset status
router.patch('/:id/status', (req, res) => {
  const { id } = req.params;
  const { status, health } = req.body;
  try {
    db.prepare('UPDATE assets SET status = ?, health = ? WHERE id = ?').run(status, health, id);
    res.json({ message: 'Asset updated successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update asset' });
  }
});

module.exports = router;
