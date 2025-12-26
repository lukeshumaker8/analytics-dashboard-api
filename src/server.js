const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
const usersRouter = require('./routes/users');
const revenueRouter = require('./routes/revenue');
const analyticsRouter = require('./routes/analytics');
const marketingRouter = require('./routes/marketing');

app.use('/api/users', usersRouter);
app.use('/api/revenue', revenueRouter);
app.use('/api/analytics', analyticsRouter);
app.use('/api/marketing', marketingRouter);

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'Analytics API is running' });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!' });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});