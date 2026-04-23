const cron = require('node-cron');
const db = require('./db');

// Run every 30 minutes: check SLA deadlines and escalate
function startEscalationCron() {
  cron.schedule('*/30 * * * *', () => {
    const now = new Date().toISOString();
    
    // Find issues past SLA deadline, not yet resolved
    const overdueL1 = db.prepare(`
      SELECT * FROM issues
      WHERE status IN ('In Progress', 'Auto-Verified', 'Pending')
        AND escalation_level = 1
        AND sla_deadline IS NOT NULL
        AND sla_deadline < ?
    `).all(now);

    overdueL1.forEach(issue => {
      db.prepare(`UPDATE issues SET escalation_level = 2, updated_at = datetime('now') WHERE id = ?`).run(issue.id);
      db.prepare(`INSERT INTO audit_log (issue_id, action, actor_id, actor_name, notes) VALUES (?,?,?,?,?)`)
        .run(issue.id, 'AUTO_ESCALATED_L2', 'SYSTEM', 'CivicLens Bot', 'SLA breached. Issue escalated to Zone Admin (Level 2).');
      console.log(`[ESCALATE] Issue ${issue.id} escalated to L2 (SLA breached)`);
    });

    // Level 2 → 3 escalation (another 24 hours)
    const overdueL2 = db.prepare(`
      SELECT * FROM issues
      WHERE status IN ('In Progress', 'Auto-Verified', 'Pending')
        AND escalation_level = 2
        AND sla_deadline IS NOT NULL
        AND datetime(sla_deadline, '+24 hours') < ?
    `).all(now);

    overdueL2.forEach(issue => {
      db.prepare(`UPDATE issues SET escalation_level = 3, updated_at = datetime('now') WHERE id = ?`).run(issue.id);
      db.prepare(`INSERT INTO audit_log (issue_id, action, actor_id, actor_name, notes) VALUES (?,?,?,?,?)`)
        .run(issue.id, 'AUTO_ESCALATED_L3', 'SYSTEM', 'CivicLens Bot', 'Zone Admin failed to act. Escalated to City Head (Level 3).');
      console.log(`[ESCALATE] Issue ${issue.id} escalated to L3 (Zone Admin failed)`);
    });
  });

  console.log('[CRON] SLA Escalation engine running (every 30 min)');
}

module.exports = { startEscalationCron };
