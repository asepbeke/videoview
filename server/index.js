const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const apiRouter = require('./api');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use('/api', apiRouter);

// Serve static frontend files built by Vite
const distPath = path.join(__dirname, '..', 'dist');
app.use(express.static(distPath));

// Fallback to index.html for client-side SPA routing
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) {
    return next();
  }
  const indexPath = path.join(distPath, 'index.html');
  res.sendFile(indexPath, (err) => {
    if (err) {
      res.status(200).send(`
        <!DOCTYPE html>
        <html>
          <head><title>CineLib Video Library API</title></head>
          <body style="font-family: sans-serif; background: #0b0f19; color: #fff; padding: 2rem; text-align: center;">
            <h1>CineLib Server Running</h1>
            <p>API is active at <a href="/api/stats" style="color: #6366f1;">/api/stats</a></p>
            <p>Frontend is currently building or running in Vite dev mode.</p>
          </body>
        </html>
      `);
    }
  });
});

app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`🎬 CineLib Video Library Server running!`);
  console.log(`🌐 URL: http://localhost:${PORT}`);
  console.log(`📊 API Stats: http://localhost:${PORT}/api/stats`);
  console.log(`🎥 API Videos: http://localhost:${PORT}/api/videos`);
  console.log(`====================================================`);
});
