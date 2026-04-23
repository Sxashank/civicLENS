require('dotenv').config();
const db = require('./db');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

async function seed() {
  console.log('🌱 Seeding CivicLens demo data...');

  // ── Users ──────────────────────────────────────────────
  const users = [
    { name: 'Admin Singh', email: 'admin@city.gov',   password: 'admin123',   role: 'admin',    zone: 'North Zone' },
    { name: 'Head Kumar',  email: 'head@city.gov',    password: 'head123',    role: 'cityhead', zone: 'City HQ' },
    { name: 'Priya Sharma',email: 'citizen@city.gov', password: 'citizen123', role: 'citizen',  zone: null },
    { name: 'Rahul Verma', email: 'rahul@city.gov',   password: 'rahul123',   role: 'citizen',  zone: null, trust: 75 },
  ];

  const userIds = {};
  for (const u of users) {
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(u.email);
    if (existing) { userIds[u.email] = existing.id; console.log(`  ↳ User already exists: ${u.email}`); continue; }
    const hash = await bcrypt.hash(u.password, 10);
    const id = uuidv4();
    db.prepare('INSERT INTO users (id,name,email,password_hash,role,zone,trust_points) VALUES (?,?,?,?,?,?,?)')
      .run(id, u.name, u.email, hash, u.role, u.zone || null, u.trust || 0);
    userIds[u.email] = id;
    console.log(`  ✓ Created user: ${u.email}`);
  }

  // ── Workforce ──────────────────────────────────────────
  const workers = [
    { name: 'Ramesh Jadhav', id_card_num: 'WRK-001', trade_type: 'Plumber',     shift_start: '08:00', shift_end: '16:00', is_team_leader: 1, phone: '555-0101' },
    { name: 'Suresh Patil',  id_card_num: 'WRK-002', trade_type: 'Electrician', shift_start: '09:00', shift_end: '17:00', is_team_leader: 1, phone: '555-0102' },
    { name: 'Anil Nair',     id_card_num: 'WRK-003', trade_type: 'Road',        shift_start: '07:00', shift_end: '15:00', is_team_leader: 0, phone: null },
    { name: 'Mohan Das',     id_card_num: 'WRK-004', trade_type: 'Sanitation',  shift_start: '06:00', shift_end: '14:00', is_team_leader: 0, phone: null },
    { name: 'Kavitha Rao',   id_card_num: 'WRK-005', trade_type: 'General',     shift_start: '09:00', shift_end: '17:00', is_team_leader: 1, phone: '555-0105' },
  ];

  for (const w of workers) {
    const existing = db.prepare('SELECT id FROM workforce WHERE id_card_num = ?').get(w.id_card_num);
    if (existing) { console.log(`  ↳ Worker already exists: ${w.name}`); continue; }
    db.prepare('INSERT INTO workforce (id,name,id_card_num,trade_type,shift_start,shift_end,is_team_leader,phone) VALUES (?,?,?,?,?,?,?,?)')
      .run(uuidv4(), w.name, w.id_card_num, w.trade_type, w.shift_start, w.shift_end, w.is_team_leader, w.phone);
    console.log(`  ✓ Created worker: ${w.name}`);
  }

  // ── Sample Issues ──────────────────────────────────────
  const citizenId  = userIds['citizen@city.gov'];
  const rahulId    = userIds['rahul@city.gov'];

  const sampleIssues = [
    {
      title: 'Large pothole on MG Road near bus stop',
      description: 'A massive pothole has formed after the rains, spanning nearly 1.5m wide. Multiple vehicles have been damaged.',
      category: 'Pothole', ml_severity_score: 82, ml_notes: 'Large structural road cavity visible. High vehicle hazard risk.',
      lat: 12.9716, lng: 77.5946, address: 'MG Road, Bengaluru',
      status: 'Pending', reporter_id: citizenId, upvote_count: 3, is_super_issue: 1,
      aggregated_reporter_ids: JSON.stringify([citizenId, rahulId]),
    },
    {
      title: 'Burst water main near Central Park',
      description: 'Water gushing from underground pipe. Road is flooded.',
      category: 'Water Leak', ml_severity_score: 91, ml_notes: 'Major water main rupture. Immediate dispatch required.',
      lat: 12.9810, lng: 77.6080, address: 'Central Park Road, Bengaluru',
      status: 'In Progress', reporter_id: rahulId, upvote_count: 5, is_super_issue: 1,
      aggregated_reporter_ids: JSON.stringify([rahulId, citizenId]),
      escalation_level: 2,
    },
    {
      title: 'Street light out on Residency Road',
      description: 'Three consecutive street lights not working since 2 days.',
      category: 'Broken Street Light', ml_severity_score: 45, ml_notes: 'Multiple lights out, safety hazard at night.',
      lat: 12.9750, lng: 77.6010, address: 'Residency Road, Bengaluru',
      status: 'Auto-Verified', reporter_id: citizenId, upvote_count: 1,
    },
    {
      title: 'Overflowing garbage bins - Koramangala',
      description: 'Garbage hasn\'t been collected for 3 days. Health hazard.',
      category: 'Garbage', ml_severity_score: 58, ml_notes: 'Overflowing municipal bins. Sanitation risk.',
      lat: 12.9352, lng: 77.6245, address: 'Koramangala 4th Block, Bengaluru',
      status: 'Resolved', reporter_id: citizenId, upvote_count: 8,
      resolved_at: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      title: 'Sewage overflow blocking footpath',
      description: 'Sewage water overflowing from manhole on the main footpath.',
      category: 'Sewage', ml_severity_score: 76, ml_notes: 'Sewage overflow confirmed. Public health emergency.',
      lat: 12.9600, lng: 77.5900, address: 'Jayanagar 5th Block, Bengaluru',
      status: 'Pending', reporter_id: rahulId, upvote_count: 2,
      escalation_level: 3,
    },
  ];

  for (const issue of sampleIssues) {
    const existing = db.prepare('SELECT id FROM issues WHERE title = ?').get(issue.title);
    if (existing) { console.log(`  ↳ Issue already exists: ${issue.title}`); continue; }
    const id = uuidv4();
    const deadline = new Date(Date.now() + 48 * 3600000).toISOString();
    db.prepare(`
      INSERT INTO issues
        (id,title,description,category,ml_severity_score,ml_notes,lat,lng,address,
         status,reporter_id,upvote_count,is_super_issue,aggregated_reporter_ids,
         escalation_level,sla_deadline,resolved_at)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
    `).run(
      id, issue.title, issue.description, issue.category,
      issue.ml_severity_score, issue.ml_notes,
      issue.lat, issue.lng, issue.address,
      issue.status, issue.reporter_id,
      issue.upvote_count || 1,
      issue.is_super_issue ? 1 : 0,
      issue.aggregated_reporter_ids || JSON.stringify([issue.reporter_id]),
      issue.escalation_level || 1,
      deadline,
      issue.resolved_at || null,
    );
    db.prepare('INSERT INTO audit_log (issue_id,action,actor_id,actor_name,notes) VALUES (?,?,?,?,?)')
      .run(id, 'SUBMITTED', issue.reporter_id, 'Seed Script', 'Demo issue created by seed.');
    console.log(`  ✓ Created issue: ${issue.title.slice(0, 50)}`);
  }

  // ── Municipal Assets ──────────────────────────────────
  const sampleAssets = [
    { id: 'V-101', name: 'Rapid Response Unit', type: 'Vehicle', status: 'Operational', health: 94, location: 'Sector 4', last_service: '2d ago' },
    { id: 'V-102', name: 'Heavy Excavator', type: 'Machinery', status: 'Maintenance', health: 42, location: 'Central Depot', last_service: '12d ago' },
    { id: 'P-504', name: 'Smart Grid Node', type: 'Infrastructure', status: 'Operational', health: 98, location: 'Industrial Zone', last_service: '1m ago' },
    { id: 'W-202', name: 'Water Filtration Unit', type: 'Infrastructure', status: 'Warning', health: 65, location: 'North Quadrant', last_service: '5d ago' },
    { id: 'D-001', name: 'Surveillance Drone', type: 'Hardware', status: 'Operational', health: 88, location: 'Mobile', last_service: '1d ago' },
  ];

  for (const a of sampleAssets) {
    const existing = db.prepare('SELECT id FROM assets WHERE id = ?').get(a.id);
    if (existing) continue;
    db.prepare('INSERT INTO assets (id, name, type, status, health, location, last_service) VALUES (?,?,?,?,?,?,?)')
      .run(a.id, a.name, a.type, a.status, a.health, a.location, a.last_service);
    console.log(`  ✓ Created asset: ${a.id} - ${a.name}`);
  }

  console.log('\n✅ Seed complete!\n');
  console.log('  Admin login  → admin@city.gov   / admin123');
  console.log('  Citizen login→ citizen@city.gov / citizen123');
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
