const express = require('express');
const path = require('path');
const cors = require('cors');
const bodyParser = require('body-parser');
const nreRoutes = require('./routes/nre.routes');
const authRoutes = require('./routes/auth.routes');

const app = express();
app.use(cors());
app.use(bodyParser.json());

app.use('/api/auth', authRoutes);
app.use('/api/nre', nreRoutes);

// Serve frontend in production
if (process.env.NODE_ENV === 'production') {
  const frontendDist = path.join(__dirname, '../../frontend/dist');
  app.use(express.static(frontendDist));
  app.get('*', (req, res) => res.sendFile(path.join(frontendDist, 'index.html')));
}

// global error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ success: false, message: err.message || 'Internal server error', error: process.env.NODE_ENV === 'development' ? err.stack : undefined });
});

module.exports = app;
