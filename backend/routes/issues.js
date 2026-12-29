const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const db = require('../db');
const { analyzeImage } = require('../vision');
const { requireAuth, requireRole } = require('./auth');

// Setup multer for image uploads
const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: uploadsDir,
  filename: (req, file, cb) => cb(null, `${uuidv4()}-${file.originalname}`)
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

// Simple geo-proximity check (Haversine)
function haversineDistance(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const toRad = d => d * Math.PI / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a = Math.sin(dLat/2)**2 + Math.cos(toRad(lat1))*Math.cos(toRad(lat2))*Math.sin(dLng/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

// Find duplicate within 100m of same category
function findDuplicate(lat, lng, category) {
  const nearby = db.prepare(`
    SELECT * FROM issues
    WHERE status NOT IN ('Resolved') AND category = ?
    AND lat IS NOT NULL AND lng IS NOT NULL
  `).all(category);

  for (const issue of nearby) {
    const dist = haversineDistance(lat, lng, issue.lat, issue.lng);
    if (dist <= 100) return issue;
  }
  return null;
}

// Calculate SLA deadline (48 hours from now)
function getSLADeadline() {
  const d = new Date();
  d.setHours(d.getHours() + 48);
  return d.toISOString();
}

// ========================
// POST /api/issues - Submit new issue
// ========================
router.post('/', requireAuth, upload.single('image'), async (req, res) => {
  try {
    const { title, description, lat, lng, address, userCategory } = req.body;
    console.log(`[Issue POST] Arriving report: "${title}" from user ${req.user.id}`);
    
    if (!title || !lat || !lng) {
      console.warn('[Issue POST] Missing fields:', { title, lat, lng });
      return res.status(400).json({ error: 'Missing required fields' });
    }
    if (!req.file) {
      console.warn('[Issue POST] No file uploaded');
      return res.status(400).json({ error: 'Live photo required' });
    }

    const reporter_id = req.user.id;
    const reporter = db.prepare('SELECT * FROM users WHERE id = ?').get(reporter_id);

    // === Vision AI Analysis ===
    const vision = await analyzeImage(req.file.path);
    
    // === Mismatch Detection ===
    let categoryMismatch = false;
    let needs_revision = false;
    if (userCategory && vision.category && userCategory.toLowerCase() !== vision.category.toLowerCase()) {
      categoryMismatch = true;
      needs_revision = true;
      console.log(`[System Mailer] 📧 Email sent to ${reporter.email}: Your description ("${userCategory}") does not match the uploaded image ("${vision.category}"). We have proceeded with the image classification, but please rewrite your description.`);
    }

    // "if both image and text doesn't match go forward with image"
    const finalCategory = categoryMismatch ? vision.category : (vision.confidence >= 70 ? vision.ml_category || vision.category : (userCategory || vision.category));
    const finalSeverity = vision.severity_score;

    // === Duplicate Detection ===
    const duplicate = findDuplicate(parseFloat(lat), parseFloat(lng), finalCategory);
    
    if (duplicate) {
      // Merge into existing "Super Issue"
      const currentReporters = JSON.parse(duplicate.aggregated_reporter_ids || '[]');
      if (!currentReporters.includes(reporter_id)) {
        currentReporters.push(reporter_id);
      }
      
      db.prepare(`
        UPDATE issues SET
          aggregated_reporter_ids = ?,
          upvote_count = upvote_count + 1,
          is_super_issue = 1,
          ml_severity_score = MAX(ml_severity_score, ?),
          updated_at = datetime('now')
        WHERE id = ?
      `).run(JSON.stringify(currentReporters), finalSeverity, duplicate.id);

      // Log audit
      db.prepare(`INSERT INTO audit_log (issue_id, action, actor_id, actor_name, notes) VALUES (?,?,?,?,?)`)
        .run(duplicate.id, 'DUPLICATE_MERGED', reporter_id, reporter.name, `New report merged as duplicate. Total reporters: ${currentReporters.length}`);

      const updated = db.prepare('SELECT * FROM issues WHERE id = ?').get(duplicate.id);
      return res.status(200).json({ merged: true, issue: updated, message: 'Your report has been merged with an existing Super Issue in this area!' });
    }

    // === Fresh Issue - Trust Fast-Track Check ===
    const trustScore = reporter.trust_points || 0;
    const fastTrackScore = vision.confidence + (trustScore / 10);
    const autoVerify = fastTrackScore >= 120;    // Determining Final Status based on AI Verification
    let status = 'Pending';
    if (vision.success && !vision.mismatch_detected && vision.confidence >= 0.8) {
      status = 'Auto-Verified';
      console.log(`[Vision] Auto-Verification successful for issue: ${title}`);
    } else if (vision.mismatch_detected) {
      status = 'Admin Review';
      console.warn(`[Vision] Mismatch detected for issue: ${title}. Highlighting for admin review.`);
    }

    const id = uuidv4();

    db.prepare(`
      INSERT INTO issues (
        id, title, description, category, ml_severity_score, ml_category, ml_notes, 
        image_path, lat, lng, address, status, reporter_id, aggregated_reporter_ids, 
        sla_deadline, mismatch_detected, match_probability
      )
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
    `).run(
      id, title, description || '',
      finalCategory, finalSeverity, vision.category, vision.notes,
      req.file.filename,
      parseFloat(lat), parseFloat(lng), address || '',
      status, reporter_id,
      JSON.stringify([reporter_id]),
      status === 'Auto-Verified' ? getSLADeadline() : null,
      vision.mismatch_detected ? 1 : 0,
      vision.match_probability || 0
    );

    db.prepare(`INSERT INTO audit_log (issue_id, action, actor_id, actor_name, notes) VALUES (?,?,?,?,?)`)
      .run(id, autoVerify ? 'AUTO_VERIFIED' : 'SUBMITTED', reporter_id, reporter.name, 
        autoVerify ? `Auto-approved: Trust=${trustScore}, AI Confidence=${vision.confidence}` : 'Pending admin review');

    const issue = db.prepare('SELECT * FROM issues WHERE id = ?').get(id);
    res.status(201).json({ merged: false, issue, autoVerified: autoVerify });
    
  } catch (err) {
    console.error('Issue submit error:', err);
    res.status(500).json({ error: err.message });
  }
});
// ========================
// PATCH /api/issues/:id/classify - Admin manual classification
// ========================
router.patch('/:id/classify', requireAuth, requireRole('admin', 'cityhead'), (req, res) => {
  try {
    const { category, status } = req.body;
    if (!category) return res.status(400).json({ error: 'Category is required' });

    db.prepare(`
      UPDATE issues SET 
        category = ?, 
        status = ?, 
        updated_at = datetime('now')
      WHERE id = ?
    `).run(category, status || 'Pending', req.params.id);

    db.prepare('INSERT INTO audit_log (issue_id, action, actor_id, actor_name, notes) VALUES (?,?,?,?,?)')
      .run(req.params.id, 'ADMIN_CLASSIFIED', req.user.id, req.user.name, `Manually classified to ${category} and status set to ${status || 'Pending'}.`);

    res.json({ success: true });
  } catch (err) {
    console.error('Classify error:', err);
    res.status(500).json({ error: err.message });
  }
});

// ========================
// GET /api/issues - Get all issues (paginated, filtered)
// ========================
router.get('/', requireAuth, (req, res) => {
  const { status, category, escalation, page = 1, limit = 20 } = req.query;
  const offset = (parseInt(page) - 1) * parseInt(limit);

  let query = 'SELECT i.*, u.name as reporter_name, u.trust_points as reporter_trust FROM issues i LEFT JOIN users u ON i.reporter_id = u.id WHERE 1=1';
  const params = [];

  if (status) { query += ' AND i.status = ?'; params.push(status); }
  if (category) { query += ' AND i.category = ?'; params.push(category); }
  if (escalation) { query += ' AND i.escalation_level = ?'; params.push(parseInt(escalation)); }
  
  // By default allow citizens to see community issues unless 'mine' scope is requested
  if (req.user.role === 'citizen' && req.query.scope === 'mine') { 
    query += ' AND (i.reporter_id = ? OR i.aggregated_reporter_ids LIKE ?)';
    params.push(req.user.id, `%${req.user.id}%`);
  }

  query += ' ORDER BY (i.ml_severity_score * i.upvote_count) DESC, i.created_at DESC LIMIT ? OFFSET ?';
  params.push(parseInt(limit), offset);

  const issues = db.prepare(query).all(...params);
  const total = db.prepare('SELECT COUNT(*) as cnt FROM issues').get().cnt;
  
  console.log(`[GET /issues] User ${req.user.id} (${req.user.role}) fetched ${issues.length} issues`);
  
  res.json({ issues, total, page: parseInt(page), limit: parseInt(limit) });
});

// ========================
// POST /api/issues/:id/upvote - Upvote and verify issue (Spam detection & Escalation)
// ========================
router.post('/:id/upvote', requireAuth, upload.single('image'), async (req, res) => {
  try {
    const issueId = req.params.id;
    const issue = db.prepare('SELECT * FROM issues WHERE id = ?').get(issueId);
    if (!issue) return res.status(404).json({ error: 'Issue not found' });
    
    const currentReporters = JSON.parse(issue.aggregated_reporter_ids || '[]');
    if (currentReporters.includes(req.user.id)) {
      return res.status(403).json({ error: 'You have already reported/upvoted this issue. Spam prevented.' });
    }

    // Optional spam detection via image upload verification
    if (req.file) {
      const vision = await analyzeImage(req.file.path);
      if (vision.category.toLowerCase() !== issue.category.toLowerCase()) {
        console.log(`[SPAM DETECTED] Upvote image (${vision.category}) does not match issue (${issue.category}). Taking no action / lowering trust score.`);
        db.prepare('UPDATE users SET trust_points = trust_points - 5 WHERE id = ?').run(req.user.id);
        return res.status(400).json({ error: 'Uploaded verification image does not match the issue. Action blocked.' });
      }
    }

    currentReporters.push(req.user.id);
    let newUpvotes = issue.upvote_count + 1;
    let newPriority = issue.escalation_level;

    // Priority Escalation -> Government Petition if >= 5
    if (newUpvotes >= 5 && issue.escalation_level < 3) {
      newPriority = 3; 
      console.log(`[PRIORITY ESCALATED] Issue ${issueId} reached ${newUpvotes} complaints. Escalated directly to government petition limit!`);
      // Auto-create petition logic here if needed
      const petitionExists = db.prepare('SELECT * FROM petitions WHERE issue_id = ?').get(issueId);
      if (!petitionExists) {
        db.prepare(`INSERT INTO petitions (id, title, description, goal, signatures, creator_id, creator_name, issue_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`)
          .run(uuidv4(), `Auto-Petition for: ${issue.title}`, `This recurring issue has drawn significant community attention.`, 500, newUpvotes, req.user.id, req.user.name, issue.id);
      }
    }

    db.prepare(`
      UPDATE issues SET
        upvote_count = ?,
        aggregated_reporter_ids = ?,
        escalation_level = ?,
        updated_at = datetime('now')
      WHERE id = ?
    `).run(newUpvotes, JSON.stringify(currentReporters), newPriority, issueId);

    db.prepare('INSERT INTO audit_log (issue_id, action, actor_id, actor_name, notes) VALUES (?,?,?,?,?)')
      .run(issueId, 'COMMUNITY_UPVOTE', req.user.id, req.user.name, `Upvote added. Total: ${newUpvotes}`);

    res.json({ success: true, newUpvotes, newPriority });

  } catch (err) {
    console.error('Upvote error:', err);
    res.status(500).json({ error: err.message });
  }
});

// ========================
// GET /api/issues/stats/summary - Dashboard stats (MUST be before /:id)
// ========================
router.get('/stats/summary', requireAuth, (req, res) => {
  const stats = {
    total:       db.prepare("SELECT COUNT(*) as c FROM issues").get().c,
    pending:     db.prepare("SELECT COUNT(*) as c FROM issues WHERE status = 'Pending'").get().c,
    inProgress:  db.prepare("SELECT COUNT(*) as c FROM issues WHERE status = 'In Progress'").get().c,
    resolved:    db.prepare("SELECT COUNT(*) as c FROM issues WHERE status = 'Resolved'").get().c,
    critical:    db.prepare("SELECT COUNT(*) as c FROM issues WHERE ml_severity_score >= 70").get().c,
    superIssues: db.prepare("SELECT COUNT(*) as c FROM issues WHERE is_super_issue = 1").get().c,
    escalated:   db.prepare("SELECT COUNT(*) as c FROM issues WHERE escalation_level > 1").get().c,
    byCategory:  db.prepare("SELECT category, COUNT(*) as count, AVG(ml_severity_score) as avg_severity FROM issues GROUP BY category").all(),
  };
  res.json(stats);
});

// Must come before /:id, or "clusters" is read as the id of an issue
router.get('/clusters', requireAuth, async (req, res) => {
    try {
      const issues = db.prepare('SELECT id, lat, lng, category FROM issues WHERE status != ?').all('Resolved');
      
      const axios = require('axios');
      const mlRes = await axios.post('http://localhost:5002/cluster/issues', { issues }, { timeout: 5000 });
      
      res.json(mlRes.data.clusters || []);
    } catch (err) {
      console.error('[Issues] Clustering error:', err.message);
      res.json([]); // Fallback to empty clusters
    }
});

// ========================
// GET /api/issues/:id
// ========================
router.get('/:id', requireAuth, (req, res) => {
  const issue = db.prepare(`
    SELECT i.*, u.name as reporter_name, u.trust_points as reporter_trust,
           w.name as leader_name, w.phone as leader_phone, w.experience_years, 
           w.trade_type, w.specialization, w.success_rate
    FROM issues i
    LEFT JOIN users u ON i.reporter_id = u.id
    LEFT JOIN workforce w ON i.assigned_leader_id = w.id
    WHERE i.id = ?
  `).get(req.params.id);
  
  if (!issue) return res.status(404).json({ error: 'Issue not found' });
  
  const logs = db.prepare('SELECT * FROM audit_log WHERE issue_id = ? ORDER BY created_at DESC').all(req.params.id);
  res.json({ issue, logs });
});

// ========================
// PATCH /api/issues/:id/status - Admin: update status
// ========================
router.patch('/:id/status', requireAuth, requireRole('admin', 'zoneadmin', 'cityhead'), (req, res) => {
  const { status, assigned_leader_id, notes } = req.body;
  const issue = db.prepare('SELECT * FROM issues WHERE id = ?').get(req.params.id);
  if (!issue) return res.status(404).json({ error: 'Not found' });

  const actor = db.prepare('SELECT name FROM users WHERE id = ?').get(req.user.id);

  let updateQuery = 'UPDATE issues SET status = ?, updated_at = datetime(\'now\')';
  const params = [status];

  if (assigned_leader_id) {
    updateQuery += ', assigned_leader_id = ?, sla_deadline = ?';
    params.push(assigned_leader_id, getSLADeadline());
  }
  if (status === 'Resolved') {
    updateQuery += ', resolved_at = datetime(\'now\')';
  }
  updateQuery += ' WHERE id = ?';
  params.push(req.params.id);

  db.prepare(updateQuery).run(...params);

  // Award trust points to reporters if resolved
  if (status === 'Resolved') {
    const reporters = JSON.parse(issue.aggregated_reporter_ids || '[]');
    reporters.forEach(rid => {
      db.prepare('UPDATE users SET trust_points = trust_points + 10 WHERE id = ?').run(rid);
    });
  }

  db.prepare('INSERT INTO audit_log (issue_id, action, actor_id, actor_name, notes) VALUES (?,?,?,?,?)')
    .run(req.params.id, `STATUS_CHANGED_TO_${status.toUpperCase()}`, req.user.id, actor.name, notes || '');

  const updated = db.prepare('SELECT * FROM issues WHERE id = ?').get(req.params.id);
  res.json(updated);
});

// ========================
// GET /api/issues/:id/recommend-worker - Dispatch Brain (Notebook integration)
// ========================
router.get('/:id/recommend-worker', requireAuth, requireRole('admin', 'zoneadmin', 'cityhead'), async (req, res) => {
  try {
    const issue = db.prepare('SELECT * FROM issues WHERE id = ?').get(req.params.id);
    if (!issue) return res.status(404).json({ error: 'Issue not found' });

    // Fetch potential workers
    const workers = db.prepare('SELECT * FROM workforce WHERE available = 1').all();

    // Call ML Service (Python Bridge)
    const axios = require('axios');
    const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:5002';
    
    const mlResponse = await axios.post(`${ML_SERVICE_URL}/predict/workforce`, {
      category: issue.category,
      severity: issue.ml_severity_score,
      workers: workers
    });

    const recommendation = mlResponse.data;
    const recommendedWorker = workers.find(w => w.id === recommendation.assigned_worker_id);

    res.json({
      recommendation: recommendation,
      worker: recommendedWorker
    });
  } catch (err) {
    console.error('Recommendation error:', err.message);
    res.status(500).json({ error: 'ML Intelligence Service unavailable' });
  }
});

// ========================
// POST /api/issues/:id/logs - Add a comment/log
// ========================
router.post('/:id/logs', requireAuth, (req, res) => {
  const { notes, action = 'COMMENT_ADDED' } = req.body;
  if (!notes) return res.status(400).json({ error: 'Notes required' });

  const actor = db.prepare('SELECT name FROM users WHERE id = ?').get(req.user.id);
  
  db.prepare('INSERT INTO audit_log (issue_id, action, actor_id, actor_name, notes) VALUES (?,?,?,?,?)')
    .run(req.params.id, action, req.user.id, actor.name, notes);

  const logs = db.prepare('SELECT * FROM audit_log WHERE issue_id = ? ORDER BY created_at DESC').all(req.params.id);
  res.json({ success: true, logs });
});

module.exports = router;
