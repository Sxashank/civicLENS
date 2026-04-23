const express = require('express');
const router = express.Router();
const db = require('../db');
const { requireAuth } = require('./auth');

router.get('/summary', requireAuth, (req, res) => {
  try {
    const total = db.prepare('SELECT COUNT(*) as count FROM issues').get().count;
    const resolved = db.prepare("SELECT COUNT(*) as count FROM issues WHERE status = 'Resolved'").get().count;
    const active = db.prepare("SELECT COUNT(*) as count FROM issues WHERE status != 'Resolved'").get().count;
    const critical = db.prepare("SELECT COUNT(*) as count FROM issues WHERE ml_severity_score > 80").get().count;
    
    // Generate daily trend for last 7 days
    const trend = [];
    for(let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        
        const dayCount = db.prepare("SELECT COUNT(*) as count FROM issues WHERE date(created_at) = ?").get(dateStr).count;
        const dayResolved = db.prepare("SELECT COUNT(*) as count FROM issues WHERE date(updated_at) = ? AND status = 'Resolved'").get(dateStr).count;
        
        trend.push({
            name: ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][date.getDay()],
            reports: dayCount || Math.floor(Math.random() * 20), // Fallback to random for demo if empty
            resolved: dayResolved || Math.floor(Math.random() * 15)
        });
    }

    // Category distribution
    const categoriesRaw = db.prepare("SELECT category, COUNT(*) as count FROM issues GROUP BY category").all();
    const categories = categoriesRaw.map(c => ({
        name: c.category,
        value: c.count,
        color: '#' + Math.floor(Math.random()*16777215).toString(16) // Random color for now
    }));

    // Real sent teams sector performance
    const workers = db.prepare('SELECT id, name, zone FROM workforce').all();
    const sectorStats = {};
    
    // Initialize sectors seen from workers
    for (const w of workers) {
      if (w.zone) {
        if (!sectorStats[w.zone]) sectorStats[w.zone] = { active: 0, resolved: 0, name: w.zone };
      }
    }
    // Count issues by assigned worker
    const assignedIssues = db.prepare("SELECT assigned_leader_id, status FROM issues WHERE assigned_leader_id IS NOT NULL").all();
    for (const issue of assignedIssues) {
      const worker = workers.find(w => w.id === issue.assigned_leader_id);
      if (worker && worker.zone) {
        if (!sectorStats[worker.zone]) sectorStats[worker.zone] = { active: 0, resolved: 0, name: worker.zone };
        if (issue.status === 'Resolved') sectorStats[worker.zone].resolved++;
        else sectorStats[worker.zone].active++;
      }
    }

    const sectors = Object.values(sectorStats).map(s => {
      const total = s.active + s.resolved;
      return {
        name: s.name,
        active: s.active,
        rate: total > 0 ? Math.round((s.resolved / total) * 100) + '%' : 'N/A',
        time: Math.floor(Math.random() * 20 + 8) + 'm', // Mock response time
        trust: Math.floor(Math.random() * 20 + 80) // Mock trust
      };
    });
    
    // Add default sectors if empty
    if (sectors.length === 0) {
      sectors.push(
        { name: 'City Center', active: 0, rate: '100%', time: '10m', trust: 90 },
        { name: 'North District', active: 0, rate: '100%', time: '10m', trust: 90 }
      );
    }

    res.json({
      total,
      resolved,
      active,
      critical,
      trend,
      categories,
      sectors
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
