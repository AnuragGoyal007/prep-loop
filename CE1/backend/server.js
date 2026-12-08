const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');
const connectMongoDB = require('./config/db');

// Load environment variables (supports running from root or backend directory)
dotenv.config({ path: path.join(__dirname, '.env') });
dotenv.config();

// Connect to Database
connectMongoDB();

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Request logger for live debugging
app.use((req, res, next) => {
  if (req.originalUrl.startsWith('/api')) {
    console.log(`📡 [${req.method}] ${req.originalUrl}`);
  }
  next();
});

// API Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/questions', require('./routes/questionRoutes'));
app.use('/api/scheduler', require('./routes/schedulerRoutes'));
app.use('/api/sheets', require('./routes/sheetRoutes'));

// Return JSON 404 for unmatched API routes rather than falling through to SPA HTML
app.use('/api', (req, res) => {
  res.status(404).json({ success: false, error: 'API route not found' });
});

// Serve Static Frontend files (Serves dist/ if compiled, else frontend/)
const frontendDist = path.join(__dirname, '../frontend/dist');
const frontendDir = fs.existsSync(frontendDist) ? frontendDist : path.join(__dirname, '../frontend');
app.use(express.static(frontendDir));

// Fallback: serve frontend index.html for any SPA route
app.use((req, res) => {
  res.sendFile(path.join(frontendDir, 'index.html'));
});

const PORT = process.env.PORT || 5000;
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
  });
}

module.exports = app;