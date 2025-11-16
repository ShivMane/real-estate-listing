const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3001'],
  credentials: true
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Routes
app.get('/', (req, res) => {
  res.json({ 
    message: 'Real Estate API Server',
    version: '1.0.0',
    endpoints: {
      test: '/api/test',
      properties: '/api/properties'
    }
  });
});

app.get('/api/test', (req, res) => {
  res.json({ 
    message: 'API is working!',
    timestamp: new Date().toISOString()
  });
});

// Property routes
app.use('/api/properties', require('./routes/properties'));

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ 
    error: 'Internal server error',
    message: err.message 
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Start server
app.listen(port, () => {
  console.log(`
╔════════════════════════════════════════╗
║   Real Estate API Server Started       ║
║                                        ║
║   Port: ${port}                        ║
║   URL: http://localhost:${port}        ║
║   Environment: ${process.env.NODE_ENV} ║
║                                        ║
║   Endpoints:                           ║
║   - GET  /api/test                     ║
║   - GET  /api/properties               ║
║   - POST /api/properties               ║
║   - PUT  /api/properties/:id           ║
║   - DELETE /api/properties/:id         ║
╚════════════════════════════════════════╝
  `);
});

module.exports = app;