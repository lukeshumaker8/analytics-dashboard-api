const express = require('express');
const router = express.Router();
const { dbAll, dbGet } = require('../config/database');

// Get all users with optional filters
router.get('/', async (req, res) => {
    try {
        const { tier, country, limit = 100 } = req.query;
        
        let sql = 'SELECT * FROM users WHERE 1=1';
        const params = [];
        
        if (tier) {
            sql += ' AND subscription_tier = ?';
            params.push(tier);
        }
        
        if (country) {
            sql += ' AND country = ?';
            params.push(country);
        }
        
        sql += ' LIMIT ?';
        params.push(parseInt(limit));
        
        const users = await dbAll(sql, params);
        res.json(users);
    } catch (error) {
        console.error('Error fetching users:', error);
        res.status(500).json({ error: 'Failed to fetch users' });
    }
});

// Get single user by ID
router.get('/:id', async (req, res) => {
    try {
        const user = await dbGet('SELECT * FROM users WHERE id = ?', [req.params.id]);
        
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        
        res.json(user);
    } catch (error) {
        console.error('Error fetching user:', error);
        res.status(500).json({ error: 'Failed to fetch user' });
    }
});

module.exports = router;