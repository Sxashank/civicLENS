require('dotenv').config();
const db = require('./db');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

async function seed() {
  console.log('🌱 Seeding Expanded CivicLens Data (v2)...');

  // Clear existing data for a fresh start with the new schema
  console.log('  🗑️  Cleaning existing data...');
  db.exec('DELETE FROM audit_log');
  db.exec('DELETE FROM issues');
  db.exec('DELETE FROM petitions');
  db.exec('DELETE FROM workforce');
  db.exec('DELETE FROM users');

  // ── Users ──────────────────────────────────────────────
  const users = [
    { name: 'Admin Singh', email: 'admin@city.gov',   password: 'admin123',   role: 'admin',    zone: 'North Zone' },
    { name: 'Head Kumar',  email: 'head@city.gov',    password: 'head123',    role: 'cityhead', zone: 'City HQ' },
    { name: 'Citizen User',email: 'citizen@city.gov', password: 'citizen123', role: 'citizen',  zone: null },
  ];

  const userIds = {};
  for (const u of users) {
    const hash = await bcrypt.hash(u.password, 10);
    const id = uuidv4();
    db.prepare('INSERT INTO users (id,name,email,password_hash,role,zone,trust_points) VALUES (?,?,?,?,?,?,?)')
      .run(id, u.name, u.email, hash, u.role, u.zone || null, 0);
    userIds[u.email] = id;
    console.log(`  ✓ Created user: ${u.email}`);
  }

  // ── Workforce (50 Workers) ─────────────────────────────
  const names = ['Arjun', 'Bhavna', 'Chetan', 'Deepika', 'Eshan', 'Farah', 'Gaurav', 'Hina', 'Ishaan', 'Jaya', 'Karthik', 'Lata', 'Manish', 'Neha', 'Ojas', 'Pooja', 'Qasim', 'Riya', 'Sanjay', 'Tanvi', 'Uday', 'Vidya', 'Waseem', 'Xavier', 'Yash', 'Zoya'];
  const trades = ['Electrician', 'Plumber', 'Road', 'Sanitation', 'General'];
  const specializations = {
    'Electrician': ['High Voltage', 'Street Lighting', 'Circuit Repair', 'Grid Integration'],
    'Plumber': ['Pipeline Burst', 'Sewage Block', 'Water Meter', 'Water Quality'],
    'Road': ['Asphalt Laying', 'Pothole Filling', 'Structural Support', 'Drainage'],
    'Sanitation': ['Waste Management', 'Biohazard', 'Industrial Cleaning', 'Drainage Cleaning'],
    'General': ['Maintenance', 'Inspection', 'Safety Audit', 'Logistics']
  };

  console.log('  👷 Generating 50 workers...');
  for (let i = 1; i <= 50; i++) {
    const trade = trades[Math.floor(Math.random() * trades.length)];
    const specs = specializations[trade];
    const spec = specs[Math.floor(Math.random() * specs.length)];
    const exp = Math.floor(Math.random() * 15) + 1; // 1-15 years
    const leader = exp > 8 && Math.random() > 0.5 ? 1 : 0;
    
    db.prepare(`
      INSERT INTO workforce 
        (id, name, id_card_num, trade_type, shift_start, shift_end, is_team_leader, phone, zone, available, experience_years, success_rate, current_workload, specialization)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)
    `).run(
      uuidv4(),
      `${names[i % names.length]} ${['Sharma', 'Verma', 'Patil', 'Reddy', 'Khan'][i % 5]}`,
      `WRK-${String(i).padStart(3, '0')}`,
      trade,
      '09:00', '17:00',
      leader,
      `555-${String(1000 + i).slice(1)}`,
      ['North', 'South', 'East', 'West', 'Central'][i % 5] + ' Zone',
      1,
      exp,
      (Math.random() * 0.2 + 0.8).toFixed(2), // 0.8 to 1.0
      Math.floor(Math.random() * 3),
      spec
    );
  }

  const citizenId = userIds['citizen@city.gov'];

  // ── Sample Issue ────────────────────────────────────────
  db.prepare(`
    INSERT INTO issues (id, title, description, category, ml_severity_score, ml_category, ml_notes, lat, lng, address, status, reporter_id)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    uuidv4(),
    'Major Water Main Burst',
    'Water flooding the basement of Apartment complex',
    'Water Leak',
    92,
    'Water Leak',
    'Detected severe pipe rupture via Vision AI simulation',
    12.9716, 77.5946,
    'Koramangala 80ft Road',
    'Pending',
    citizenId
  );

  console.log('\n✅ Expanded Seed complete! (50 Workers generated)\n');
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
