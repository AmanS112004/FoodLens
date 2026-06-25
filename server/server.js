require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { connectDB, getDbMode } = require('./config/db');

const app = express();

// Initialize Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' })); // Support base64 image strings or screenshots

// Connect to Database
connectDB().then(({ isMockMode }) => {
  if (isMockMode) {
    console.log('\x1b[36m%s\x1b[0m', '🚀 ProteinLens backend running in [MOCK DATABASE MODE]. Active memory tables enabled.');
  } else {
    console.log('\x1b[36m%s\x1b[0m', '🚀 ProteinLens backend running in [PRODUCTION MONGODB MODE].');
  }
});

// Define Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/analytics', require('./routes/analytics'));
app.use('/api/analyze', require('./routes/analyze'));

// Basic health check
app.get('/', (req, res) => {
  res.json({
    status: 'online',
    platform: 'ProteinLens',
    version: '1.0.0',
    dbMode: getDbMode() ? 'mock' : 'mongodb'
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server started on port ${PORT}`);
});
