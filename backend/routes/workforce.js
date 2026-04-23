const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const db = require('../db');
const { requireAuth, requireRole } = require('./auth');

// GET all workforce
router.get('/', requireAuth, (req, res) => {
  const workers = db.prepare('SELECT * FROM workforce ORDER BY is_team_leader DESC, name ASC').all();
  res.json(workers);
});

// GET leaders only
router.get('/leaders', requireAuth, (req, res) => {
  const leaders = db.prepare('SELECT * FROM workforce WHERE is_team_leader = 1 AND available = 1').all();
  res.json(leaders);
});

// POST add worker
router.post('/', requireAuth, requireRole('admin', 'cityhead'), (req, res) => {
  const { name, id_card_num, trade_type, shift_start, shift_end, is_team_leader, phone, zone } = req.body;
  if (!name || !id_card_num || !trade_type) return res.status(400).json({ error: 'Missing fields' });

  const id = uuidv4();
  db.prepare(`
    INSERT INTO workforce (id, name, id_card_num, trade_type, shift_start, shift_end, is_team_leader, phone, zone)
    VALUES (?,?,?,?,?,?,?,?,?)
  `).run(id, name, id_card_num, trade_type, shift_start || '09:00', shift_end || '17:00', is_team_leader ? 1 : 0, phone || null, zone || null);

  res.status(201).json(db.prepare('SELECT * FROM workforce WHERE id = ?').get(id));
});

// PATCH update availability
router.patch('/:id/availability', requireAuth, requireRole('admin', 'cityhead'), (req, res) => {
  const { available } = req.body;
  db.prepare('UPDATE workforce SET available = ? WHERE id = ?').run(available ? 1 : 0, req.params.id);
  res.json({ success: true });
});

// POST /auto-assign/:issueId - Smart ML-based dispatch algorithm
router.post('/auto-assign/:issueId', requireAuth, requireRole('admin', 'cityhead', 'zoneadmin'), (req, res) => {
  const issueId = req.params.issueId;
  console.log(`[Dispatcher] Auto-assign requested for issue: ${issueId}`);
  
  const issue = db.prepare('SELECT * FROM issues WHERE id = ?').get(issueId);
  
  if (!issue) {
    console.error(`[Dispatcher] Issue not found: ${issueId}`);
    return res.status(404).json({ error: 'Issue not found' });
  }
  if (issue.status === 'Resolved') return res.status(400).json({ error: 'Issue already resolved' });

  // 1. Map Issue Category to Worker Trade Type
  let requiredTrade = 'General';
  const cat = (issue.category || '').toLowerCase();
  if (cat.includes('pothole') || cat.includes('road')) requiredTrade = 'Road';
  else if (cat.includes('light') || cat.includes('electric')) requiredTrade = 'Electrician';
  else if (cat.includes('water') || cat.includes('pipe') || cat.includes('leak')) requiredTrade = 'Plumber';
  else if (cat.includes('trash') || cat.includes('sanitation')) requiredTrade = 'Sanitation';
  else if (cat.includes('vandalism') || cat.includes('security')) requiredTrade = 'Police';

  // 2. Fetch Workers (Filter by trade type if strict, but fall back if none)
  let workers = db.prepare('SELECT * FROM workforce WHERE available = 1 AND trade_type = ?').all(requiredTrade);
  if (workers.length === 0) {
    // Fallback: everyone available
    workers = db.prepare('SELECT * FROM workforce WHERE available = 1').all();
  }
  if (workers.length === 0) return res.status(400).json({ error: 'No workers currently available in the city fleet' });

  // 3. Traffic / Priority Weighting (Simulating ML traffic layer data)
  // Distance from city center (40.7128, -74.0060) as a proxy for "large traffic area"
  const distFromCenter = Math.sqrt(Math.pow((issue.lat || 0) - 40.7128, 2) + Math.pow((issue.lng || 0) - (-74.0060), 2));
  const isHighTraffic = distFromCenter < 0.05; // Tight radius => high traffic
  
  const effectiveSeverity = issue.ml_severity_score + (isHighTraffic ? 20 : 0) + (issue.upvote_count * 5);

  // 4. Score each worker (Load Balancing + Experience)
  // Get active load for each worker
  const activeLoadsRows = db.prepare("SELECT assigned_leader_id, COUNT(*) as count FROM issues WHERE status NOT IN ('Resolved', 'Pending') GROUP BY assigned_leader_id").all();
  const activeLoads = {};
  activeLoadsRows.forEach(r => activeLoads[r.assigned_leader_id] = r.count);

  let bestWorker = null;
  let bestScore = -9999;

  for (const worker of workers) {
    let score = 0;
    const currentLoad = activeLoads[worker.id] || 0;
    
    // Feature A: Load Balancing (No one left alone, but prevent overload)
    // The fewer tasks, the higher the score.
    score -= (currentLoad * 15); 
    
    // Feature B: Experience Matching
    // If issue is high traffic/severity, prioritize team leaders/experienced workers.
    if (effectiveSeverity > 60 && worker.is_team_leader) {
      score += 40;
    } else if (effectiveSeverity <= 60 && !worker.is_team_leader) {
      // Save experienced workers for harder tasks
      score += 20; 
    }

    // Feature C: Zone matching (if applicable)
    if (worker.zone && issue.address && issue.address.includes(worker.zone)) {
      score += 10;
    }

    if (score > bestScore) {
      bestScore = score;
      bestWorker = worker;
    }
  }

  console.log(`[Dispatcher] Best match for issue ${issueId}: ${bestWorker?.name} (Score: ${bestScore})`);
  
  if (!bestWorker) return res.status(400).json({ error: 'No suitable workers found' });

  // 5. Commit Assignment
  const slaDeadline = new Date();
  slaDeadline.setHours(slaDeadline.getHours() + (effectiveSeverity > 80 ? 12 : 48));

  db.prepare(`
    UPDATE issues 
    SET assigned_leader_id = ?, status = 'Assigned', sla_deadline = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(bestWorker.id, slaDeadline.toISOString(), issue.id);

  db.prepare('INSERT INTO audit_log (issue_id, action, actor_id, actor_name, notes) VALUES (?,?,?,?,?)')
    .run(issue.id, 'AUTO_ASSIGNED_SMART', req.user.id, 'CivicAI Dispatcher', `Assigned to ${bestWorker.name} (${bestWorker.trade_type}) via ML traffic/load balancer.`);

  res.json({
    success: true,
    worker: bestWorker,
    reasoning: `Selected ${bestWorker.name} due to optimal load balance (Current Tasks: ${activeLoads[bestWorker.id] || 0}) and experience matching for severity ${effectiveSeverity}.`
  });
});

// DELETE worker
router.delete('/:id', requireAuth, requireRole('admin', 'cityhead'), (req, res) => {
  db.prepare('DELETE FROM workforce WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

module.exports = router;
