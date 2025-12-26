const express = require('express');
const router = express.Router();
const { dbAll } = require('../config/database');

// Get user engagement metrics (UPDATED: More realistic calculation)
router.get('/engagement', async (req, res) => {
    try {
        // Consider users "active" only if they logged in within last 30 days
        const sql = `
            SELECT 
                u.subscription_tier,
                COUNT(DISTINCT u.id) as total_users,
                COUNT(DISTINCT CASE 
                    WHEN le.login_timestamp >= date('now', '-30 days') 
                    THEN le.user_id 
                END) as active_users,
                CAST(COUNT(DISTINCT CASE 
                    WHEN le.login_timestamp >= date('now', '-30 days') 
                    THEN le.user_id 
                END) AS FLOAT) / NULLIF(COUNT(DISTINCT u.id), 0) * 100 as engagement_rate,
                AVG(login_count) as avg_logins_per_user
            FROM users u
            LEFT JOIN (
                SELECT user_id, COUNT(*) as login_count, MAX(login_timestamp) as login_timestamp
                FROM login_events
                GROUP BY user_id
            ) le ON u.id = le.user_id
            GROUP BY u.subscription_tier
        `;
        
        const engagement = await dbAll(sql);
        res.json(engagement);
    } catch (error) {
        console.error('Error fetching engagement:', error);
        res.status(500).json({ error: 'Failed to fetch engagement metrics' });
    }
});

// Get feature usage stats (UPDATED: with date filtering)
router.get('/features', async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        
        let sql = `
            SELECT 
                feature_name,
                COUNT(DISTINCT user_id) as unique_users,
                SUM(usage_count) as total_usage,
                AVG(usage_count) as avg_usage_per_user
            FROM feature_usage
            WHERE 1=1
        `;
        const params = [];
        
        if (startDate) {
            sql += ' AND usage_date >= ?';
            params.push(startDate);
        }
        
        if (endDate) {
            sql += ' AND usage_date <= ?';
            params.push(endDate);
        }
        
        sql += ' GROUP BY feature_name ORDER BY total_usage DESC';
        
        const features = await dbAll(sql, params);
        res.json(features);
    } catch (error) {
        console.error('Error fetching feature usage:', error);
        res.status(500).json({ error: 'Failed to fetch feature usage' });
    }
});

// Get geographic distribution
router.get('/geography', async (req, res) => {
    try {
        const sql = `
            SELECT 
                country,
                state,
                city,
                latitude,
                longitude,
                COUNT(*) as user_count,
                subscription_tier
            FROM users
            GROUP BY country, state, city, latitude, longitude, subscription_tier
            ORDER BY user_count DESC
        `;
        
        const geography = await dbAll(sql);
        res.json(geography);
    } catch (error) {
        console.error('Error fetching geography:', error);
        res.status(500).json({ error: 'Failed to fetch geographic data' });
    }
});

// Get churn analysis
router.get('/churn', async (req, res) => {
    try {
        const sql = `
            SELECT 
                subscription_tier,
                COUNT(*) as total_churned,
                churn_reason,
                COUNT(*) * 100.0 / (SELECT COUNT(*) FROM users WHERE subscription_tier = u.subscription_tier AND subscription_tier != 'free') as churn_rate
            FROM users u
            WHERE is_churned = 1
            GROUP BY subscription_tier, churn_reason
            ORDER BY total_churned DESC
        `;
        
        const churnData = await dbAll(sql);
        res.json(churnData);
    } catch (error) {
        console.error('Error fetching churn data:', error);
        res.status(500).json({ error: 'Failed to fetch churn data' });
    }
});

// Get refund analysis
router.get('/refunds', async (req, res) => {
    try {
        const sql = `
            SELECT 
                strftime('%Y-%m', revenue_date) as month,
                COUNT(*) as refund_count,
                SUM(ABS(amount)) as total_refunded,
                refund_reason
            FROM revenue
            WHERE is_refund = 1
            GROUP BY month, refund_reason
            ORDER BY month DESC
        `;
        
        const refundData = await dbAll(sql);
        res.json(refundData);
    } catch (error) {
        console.error('Error fetching refund data:', error);
        res.status(500).json({ error: 'Failed to fetch refund data' });
    }
});

module.exports = router;