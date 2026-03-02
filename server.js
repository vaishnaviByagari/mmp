const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('frontend'));

// Routes
app.use('/api/auth', require('./backend/routes/auth'));
app.use('/api/donors', require('./backend/routes/donors'));
app.use('/api/requests', require('./backend/routes/requests'));
app.use('/api/inventory', require('./backend/routes/inventory'));
app.use('/api/bloodbanks', require('./backend/routes/bloodbanks'));

// Serve frontend - no catch-all needed since express.static handles it
// The express.static middleware above will serve all files from the frontend directory

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
