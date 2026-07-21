const express = require('express');
const cors = require('cors');
const path = require('path');
const connectDB = require('./config/database');
require('dotenv').config();

const app = express();

// Connect to database
connectDB().catch(err => {
  console.error('Database connection failed:', err);
  // Continue without database
});

// Middleware
const allowedOrigins = [
  'http://localhost:3000',
  'http://https://studyzone-backend.onrender.com',
  'http://localhost:5173',
  'https://studyzone-qaio30kzc-parasuramgoud30-1909s-projects.vercel.app'
];

if (process.env.FRONTEND_URL) {
  allowedOrigins.push(process.env.FRONTEND_URL);
}

app.use(cors({
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);
    if (allowedOrigins.indexOf(origin) !== -1) return callback(null, true);
    console.log('CORS blocked origin:', origin);
    callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-Requested-With',
    'Accept',
    'Origin',
    'Access-Control-Request-Method',
    'Access-Control-Request-Headers'
  ],
  exposedHeaders: ['Access-Control-Allow-Origin'],
  optionsSuccessStatus: 200
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

console.log('Setting up routes...');

// Test route
app.post('/api/test-assignments', (req, res) => {
  console.log('TEST ROUTE HIT:', req.body);
  res.json({ success: true, data: req.body, timestamp: new Date().toISOString() });
});

// Debug auth
app.get('/api/debug-auth', (req, res) => {
  res.json({ success: true, message: 'Auth routes are accessible', timestamp: new Date().toISOString() });
});

// API routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/courses', require('./routes/courses'));
app.use('/api/assignments', require('./routes/assignments'));
app.use('/api/submissions', require('./routes/submissions'));
app.use('/api/grades', require('./routes/grades'));
app.use('/api/discussions', require('./routes/discussions'));
app.use('/api/materials', require('./routes/materials'));
app.use('/api/notifications', require('./routes/notifications'));

console.log('Routes setup complete');

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Serve static frontend files
app.use(express.static(path.join(__dirname, '../frontend')));

// Serve specific HTML pages
const htmlPages = [
  'create-course.html',
  'create-assignment.html',
  'upload-material.html',
  'create-discussion.html',
  'notifications.html',
  'grade-submission.html',
  'view-submissions.html',
  'profile.html',
  'features.html',
  'about.html',
  'contact.html'
];

htmlPages.forEach(page => {
  app.get(`/${page}`, (req, res) => {
    res.sendFile(path.join(__dirname, `../frontend/${page}`));
  });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// SPA fallback for root / and unmatched frontend routes
app.get(/.*/, (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// Error handling
app.use((err, req, res, next) => {
  console.error('Error:', err.message);
  res.status(500).json({ success: false, message: 'Something went wrong!' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));

module.exports = app;
