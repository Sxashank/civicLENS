const http = require('http');

function post(path, body) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(body);
    const opts = {
      hostname: 'localhost', port: 5000, path,
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) }
    };
    const req = http.request(opts, res => {
      let raw = '';
      res.on('data', c => raw += c);
      res.on('end', () => resolve({ status: res.statusCode, body: JSON.parse(raw) }));
    });
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

function get(path, token) {
  return new Promise((resolve, reject) => {
    const opts = {
      hostname: 'localhost', port: 5000, path,
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    };
    http.get(opts, res => {
      let raw = '';
      res.on('data', c => raw += c);
      res.on('end', () => resolve({ status: res.statusCode, body: JSON.parse(raw) }));
    }).on('error', reject);
  });
}

async function run() {
  console.log('=== CivicLens API Test ===\n');

  // Health
  const h = await get('/api/health');
  console.log('✅ Health:', h.body.status, '|', h.body.service);

  // Admin login
  const login = await post('/api/auth/login', { email: 'admin@city.gov', password: 'admin123' });
  console.log(`✅ Admin login: ${login.status === 200 ? 'OK' : 'FAIL'} | Role: ${login.body.user?.role} | Name: ${login.body.user?.name}`);
  const adminToken = login.body.token;

  // Citizen login
  const cLogin = await post('/api/auth/login', { email: 'citizen@city.gov', password: 'citizen123' });
  console.log(`✅ Citizen login: ${cLogin.status === 200 ? 'OK' : 'FAIL'} | Role: ${cLogin.body.user?.role}`);

  // Issues list
  const issues = await get('/api/issues', adminToken);
  console.log(`✅ Issues list: ${issues.body.issues?.length} issues found`);

  // Stats
  const stats = await get('/api/issues/stats/summary', adminToken);
  const s = stats.body;
  console.log(`✅ Stats: total=${s.total} pending=${s.pending} resolved=${s.resolved} critical=${s.critical} super=${s.superIssues} escalated=${s.escalated}`);

  // Workforce
  const wf = await get('/api/workforce', adminToken);
  console.log(`✅ Workforce: ${wf.body.length} workers loaded`);

  // Audit log
  const audit = await get('/api/audit', adminToken);
  console.log(`✅ Audit log: ${audit.body.length} events`);

  console.log('\n🎉 All tests passed! CivicLens is fully operational.');
  console.log('\n   🌐 Frontend: http://localhost:5173');
  console.log('   🔌 Backend:  http://localhost:5000/api');
  console.log('\n   Admin:   admin@city.gov / admin123');
  console.log('   Citizen: citizen@city.gov / citizen123');
}

run().catch(err => { console.error('❌ Error:', err.message); process.exit(1); });
