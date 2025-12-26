const express = require('express');
const router = express.Router();
const { dbAll } = require('../config/database');

// Get revenue trends over time
router.get('/trends', async (req, res) => {
    try {
        const { startDate, endDate, tier } = req.query;
        
        let sql = `
            SELECT 
                strftime('%Y-%m', revenue_date) as month,
                subscription_tier,
                SUM(amount) as total_revenue,
                COUNT(DISTINCT user_id) as paying_users,
                AVG(amount) as avg_revenue_per_user
            FROM revenue
            WHERE 1=1
        `;
        const params = [];
        
        if (startDate) {
            sql += ' AND revenue_date >= ?';
            params.push(startDate);
        }
        
        if (endDate) {
            sql += ' AND revenue_date <= ?';
            params.push(endDate);
        }
        
        if (tier) {
            sql += ' AND subscription_tier = ?';
            params.push(tier);
        }
        
        sql += ' GROUP BY month, subscription_tier ORDER BY month';
        
        const trends = await dbAll(sql, params);
        res.json(trends);
    } catch (error) {
        console.error('Error fetching revenue trends:', error);
        res.status(500).json({ error: 'Failed to fetch revenue trends' });
    }
});

// Get revenue by tier
router.get('/by-tier', async (req, res) => {
    try {
        const sql = `
            SELECT 
                subscription_tier,
                SUM(amount) as total_revenue,
                COUNT(DISTINCT user_id) as user_count,
                AVG(amount) as avg_revenue
            FROM revenue
            GROUP BY subscription_tier
            ORDER BY total_revenue DESC
        `;
        
        const byTier = await dbAll(sql);
        res.json(byTier);
    } catch (error) {
        console.error('Error fetching revenue by tier:', error);
        res.status(500).json({ error: 'Failed to fetch revenue by tier' });
    }
});

// Get revenue breakdown by payment type
router.get('/by-type', async (req, res) => {
    try {
        const sql = `
            SELECT 
                payment_type,
                SUM(CASE WHEN is_refund = 0 THEN amount ELSE 0 END) as gross_revenue,
                SUM(CASE WHEN is_refund = 1 THEN ABS(amount) ELSE 0 END) as refunds,
                SUM(amount) as net_revenue,
                COUNT(*) as transaction_count
            FROM revenue
            GROUP BY payment_type
        `;
        
        const byType = await dbAll(sql);
        res.json(byType);
    } catch (error) {
        console.error('Error fetching revenue by type:', error);
        res.status(500).json({ error: 'Failed to fetch revenue by type' });
    }
});

module.exports = router;