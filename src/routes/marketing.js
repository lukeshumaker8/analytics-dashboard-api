const express = require('express');
const router = express.Router();
const { dbAll } = require('../config/database');

// Get conversion funnel data (UPDATED: with date filtering)
router.get('/funnel', async (req, res) => {
    try {
        const { campaignId, startDate, endDate } = req.query;
        
        let sql = `
            SELECT 
                event_type,
                COUNT(*) as event_count
            FROM funnel_events
            WHERE 1=1
        `;
        const params = [];
        
        if (campaignId) {
            sql += ' AND campaign_id = ?';
            params.push(campaignId);
        }
        
        if (startDate) {
            sql += ' AND DATE(event_timestamp) >= ?';
            params.push(startDate);
        }
        
        if (endDate) {
            sql += ' AND DATE(event_timestamp) <= ?';
            params.push(endDate);
        }
        
        sql += ' GROUP BY event_type';
        
        const funnel = await dbAll(sql, params);
        
        // Calculate conversion rates
        const funnelWithRates = [];
        let previousCount = null;
        
        const order = ['visit', 'signup', 'trial', 'purchase', 'upgrade'];
        const orderedFunnel = order.map(step => 
            funnel.find(f => f.event_type === step) || { event_type: step, event_count: 0 }
        );
        
        for (const step of orderedFunnel) {
            const conversionRate = previousCount 
                ? (step.event_count / previousCount * 100).toFixed(2)
                : 100;
            
            funnelWithRates.push({
                ...step,
                conversion_rate: parseFloat(conversionRate)
            });
            
            previousCount = step.event_count;
        }
        
        res.json(funnelWithRates);
    } catch (error) {
        console.error('Error fetching funnel:', error);
        res.status(500).json({ error: 'Failed to fetch funnel data' });
    }
});

// Get campaign performance (UPDATED: with date filtering)
router.get('/campaigns', async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        
        let sql = `
            SELECT 
                c.id,
                c.name,
                c.channel,
                c.budget,
                c.start_date,
                COUNT(DISTINCT ua.user_id) as acquired_users,
                AVG(ua.cost_per_acquisition) as avg_cpa,
                SUM(r.amount) as total_revenue
            FROM campaigns c
            LEFT JOIN user_acquisitions ua ON c.id = ua.campaign_id
            LEFT JOIN revenue r ON ua.user_id = r.user_id
            WHERE 1=1
        `;
        const params = [];
        
        if (startDate) {
            sql += ' AND c.start_date >= ?';
            params.push(startDate);
        }
        
        if (endDate) {
            sql += ' AND c.start_date <= ?';
            params.push(endDate);
        }
        
        sql += ' GROUP BY c.id, c.name, c.channel, c.budget, c.start_date ORDER BY total_revenue DESC';
        
        const campaigns = await dbAll(sql, params);
        res.json(campaigns);
    } catch (error) {
        console.error('Error fetching campaigns:', error);
        res.status(500).json({ error: 'Failed to fetch campaign data' });
    }
});

// Get acquisition by channel (UPDATED: with date filtering)
router.get('/channels', async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        
        let sql = `
            SELECT 
                acquisition_channel as channel,
                COUNT(DISTINCT user_id) as users_acquired,
                AVG(cost_per_acquisition) as avg_cpa,
                SUM(cost_per_acquisition) as total_cost
            FROM user_acquisitions
            WHERE 1=1
        `;
        const params = [];
        
        if (startDate) {
            sql += ' AND acquisition_date >= ?';
            params.push(startDate);
        }
        
        if (endDate) {
            sql += ' AND acquisition_date <= ?';
            params.push(endDate);
        }
        
        sql += ' GROUP BY acquisition_channel ORDER BY users_acquired DESC';
        
        const channels = await dbAll(sql, params);
        res.json(channels);
    } catch (error) {
        console.error('Error fetching channels:', error);
        res.status(500).json({ error: 'Failed to fetch channel data' });
    }
});

// Get cohort analysis
router.get('/cohorts', async (req, res) => {
    try {
        const sql = `
            SELECT 
                strftime('%Y-%m', signup_date) as cohort_month,
                subscription_tier,
                COUNT(*) as cohort_size,
                SUM(CASE 
                    WHEN id IN (SELECT DISTINCT user_id FROM login_events 
                                WHERE login_timestamp >= date('now', '-30 days'))
                    THEN 1 ELSE 0 END) as retained_users,
                CAST(SUM(CASE 
                    WHEN id IN (SELECT DISTINCT user_id FROM login_events 
                                WHERE login_timestamp >= date('now', '-30 days'))
                    THEN 1 ELSE 0 END) AS FLOAT) / COUNT(*) * 100 as retention_rate
            FROM users
            GROUP BY cohort_month, subscription_tier
            ORDER BY cohort_month DESC
        `;
        
        const cohorts = await dbAll(sql);
        res.json(cohorts);
    } catch (error) {
        console.error('Error fetching cohorts:', error);
        res.status(500).json({ error: 'Failed to fetch cohort data' });
    }
});

module.exports = router;