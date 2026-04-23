require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({ origin: '*' }));
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Initialize DB
require('./db');

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/issues', require('./routes/issues'));
app.use('/api/workforce', require('./routes/workforce'));
app.use('/api/audit', require('./routes/audit'));
app.use('/api/analytics', require('./routes/analytics'));
app.use('/api/petitions', require('./routes/petitions'));
app.use('/api/assets', require('./routes/assets'));

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'CivicLens API', timestamp: new Date().toISOString() }));

// Start SLA escalation engine
const { startEscalationCron } = require('./escalation');
startEscalationCron();

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🏙️  CivicLens API running on http://0.0.0.0:${PORT}`);
  console.log(`📁  Uploads: http://0.0.0.0:${PORT}/uploads`);
});
