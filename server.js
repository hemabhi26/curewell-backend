const express              = require('express');
const cors                 = require('cors');
const doctorRoutes         = require('./src/api/routes/doctor.route');
const specializationRoutes = require('./src/api/routes/specialization.route');
const surgeryRoutes        = require('./src/api/routes/surgery.route');

const app  = express();
const PORT = 5000;

// ── Middleware ─────────────────────────────────────────────────────────────────
app.use(cors({ origin: 'http://localhost:3000' }));
app.use(express.json());

// ── Routes ─────────────────────────────────────────────────────────────────────
app.use('/api/doctors',         doctorRoutes);
app.use('/api/specializations', specializationRoutes);
app.use('/api/surgeries',       surgeryRoutes);

// Health check
app.get('/', (req, res) => {
  res.json({ message: 'CureWell API is running', status: 'OK' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.path} not found` });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err.message);
  res.status(500).json({ error: 'Internal server error' });
});

// ── Start Server ───────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`CureWell backend running at http://localhost:${PORT}`);
  // Initialize DB after server starts — creates tables and seeds data on first run
  require('./src/config/db');
});
