const { dbRun, dbAll } = require('../config/database');

// Helper to generate random date within last 6 months
function randomDate(daysAgo) {
    const date = new Date();
    date.setDate(date.getDate() - Math.floor(Math.random() * daysAgo));
    return date.toISOString().split('T')[0];
}

// Helper to generate random datetime within last 6 months
function randomDateTime(daysAgo) {
    const date = new Date();
    date.setDate(date.getDate() - Math.floor(Math.random() * daysAgo));
    date.setHours(Math.floor(Math.random() * 24));
    date.setMinutes(Math.floor(Math.random() * 60));
    return date.toISOString();
}

// Random selection helper
function randomChoice(array) {
    return array[Math.floor(Math.random() * array.length)];
}

// Generate realistic email
function generateEmail(name) {
    const domain = randomChoice(['gmail.com', 'yahoo.com', 'outlook.com', 'company.com', 'business.net', 'enterprise.io']);
    return `${name.toLowerCase().replace(/\s+/g, '.')}${Math.floor(Math.random() * 9999)}@${domain}`;
}

const firstNames = ['John', 'Jane', 'Michael', 'Sarah', 'David', 'Emily', 'Chris', 'Amanda', 
    'Daniel', 'Jessica', 'Matthew', 'Ashley', 'James', 'Jennifer', 'Robert', 'Lisa',
    'William', 'Linda', 'Richard', 'Patricia', 'Joseph', 'Nancy', 'Thomas', 'Betty',
    'Charles', 'Margaret', 'Christopher', 'Sandra', 'Mark', 'Ashley', 'Donald', 'Dorothy',
    'Paul', 'Kimberly', 'Steven', 'Donna', 'Andrew', 'Carol', 'Joshua', 'Michelle'];

const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 
    'Davis', 'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson',
    'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin', 'Lee', 'Thompson',
    'White', 'Harris', 'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson', 'Walker'];

const cities = [
    { city: 'New York', state: 'NY', country: 'USA', lat: 40.7128, lng: -74.0060 },
    { city: 'Los Angeles', state: 'CA', country: 'USA', lat: 34.0522, lng: -118.2437 },
    { city: 'Chicago', state: 'IL', country: 'USA', lat: 41.8781, lng: -87.6298 },
    { city: 'Houston', state: 'TX', country: 'USA', lat: 29.7604, lng: -95.3698 },
    { city: 'Phoenix', state: 'AZ', country: 'USA', lat: 33.4484, lng: -112.0740 },
    { city: 'Philadelphia', state: 'PA', country: 'USA', lat: 39.9526, lng: -75.1652 },
    { city: 'San Antonio', state: 'TX', country: 'USA', lat: 29.4241, lng: -98.4936 },
    { city: 'San Diego', state: 'CA', country: 'USA', lat: 32.7157, lng: -117.1611 },
    { city: 'Dallas', state: 'TX', country: 'USA', lat: 32.7767, lng: -96.7970 },
    { city: 'San Jose', state: 'CA', country: 'USA', lat: 37.3382, lng: -121.8863 },
    { city: 'London', state: 'England', country: 'UK', lat: 51.5074, lng: -0.1278 },
    { city: 'Toronto', state: 'ON', country: 'Canada', lat: 43.6532, lng: -79.3832 },
    { city: 'Sydney', state: 'NSW', country: 'Australia', lat: -33.8688, lng: 151.2093 },
    { city: 'Berlin', state: 'Berlin', country: 'Germany', lat: 52.5200, lng: 13.4050 },
    { city: 'Tokyo', state: 'Tokyo', country: 'Japan', lat: 35.6762, lng: 139.6503 },
    { city: 'Paris', state: 'Île-de-France', country: 'France', lat: 48.8566, lng: 2.3522 },
    { city: 'Mumbai', state: 'Maharashtra', country: 'India', lat: 19.0760, lng: 72.8777 },
    { city: 'Singapore', state: 'Singapore', country: 'Singapore', lat: 1.3521, lng: 103.8198 },
];

const subscriptionTiers = ['free', 'basic', 'premium', 'enterprise'];
const tierPrices = { free: 0, basic: 29, premium: 99, enterprise: 299 };
const churnReasons = ['price', 'features', 'support', 'competitor', 'no_longer_needed', 'other'];

const features = ['dashboard', 'reports', 'export', 'api_access', 'integrations', 
    'analytics', 'collaboration', 'automation'];

const channels = ['email', 'social', 'search', 'display', 'referral'];

async function seedDatabase() {
    console.log('Starting database seeding...');
    console.log('Target: 500 users minimum');

    try {
        // 1. Create Users (exactly 500 users with churn status)
        console.log('Creating users...');
        const userIds = [];
        const churnedUserIds = [];
        
        for (let i = 0; i < 500; i++) {
            const name = `${randomChoice(firstNames)} ${randomChoice(lastNames)}`;
            const email = generateEmail(name);
            const tier = randomChoice(subscriptionTiers);
            const location = randomChoice(cities);
            const signupDate = randomDate(180); // Last 6 months
            
            // 15% of paid users have churned
            const isChurned = tier !== 'free' && Math.random() < 0.15 ? 1 : 0;
            let churnDate = null;
            let churnReason = null;
            
            if (isChurned) {
                const signup = new Date(signupDate);
                const daysActive = Math.floor(Math.random() * 120) + 30; // Active for 30-150 days
                churnDate = new Date(signup);
                churnDate.setDate(churnDate.getDate() + daysActive);
                churnDate = churnDate.toISOString().split('T')[0];
                churnReason = randomChoice(churnReasons);
            }
            
            try {
                const result = await dbRun(
                    `INSERT INTO users (email, name, subscription_tier, country, state, city, latitude, longitude, signup_date, is_churned, churn_date, churn_reason)
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                    [email, name, tier, location.country, location.state, location.city, 
                     location.lat, location.lng, signupDate, isChurned, churnDate, churnReason]
                );
                
                userIds.push(result.lastID);
                if (isChurned) {
                    churnedUserIds.push(result.lastID);
                }
                
                // Progress indicator
                if ((i + 1) % 100 === 0) {
                    console.log(`  Created ${i + 1} users...`);
                }
            } catch (err) {
                console.error(`Error creating user ${i + 1}:`, err.message);
            }
        }
        console.log(`✓ Created ${userIds.length} users (${churnedUserIds.length} churned)`);

        // 2. Create Marketing Campaigns (20 campaigns)
        console.log('Creating marketing campaigns...');
        const campaignIds = [];
        const campaignNames = ['Summer Sale', 'Product Launch', 'Holiday Special', 'Back to School',
            'Spring Promotion', 'Black Friday', 'New Year', 'Brand Awareness', 'Retargeting',
            'Lead Generation', 'Customer Retention', 'Referral Program', 'Email Blast',
            'Social Media Push', 'Content Marketing', 'Webinar Series', 'Partner Campaign',
            'Trial Promotion', 'Upgrade Campaign', 'Win-back Campaign'];

        for (let i = 0; i < 20; i++) {
            const startDate = randomDate(180);
            const channel = randomChoice(channels);
            const budget = Math.floor(Math.random() * 50000) + 5000;
            
            const result = await dbRun(
                `INSERT INTO campaigns (name, channel, start_date, budget)
                 VALUES (?, ?, ?, ?)`,
                [campaignNames[i], channel, startDate, budget]
            );
            campaignIds.push(result.lastID);
        }
        console.log(`✓ Created ${campaignIds.length} campaigns`);

        // 3. Create User Acquisitions
        console.log('Creating user acquisitions...');
        for (const userId of userIds) {
            const campaignId = randomChoice(campaignIds);
            const channel = randomChoice(channels);
            const user = await dbAll('SELECT signup_date FROM users WHERE id = ?', [userId]);
            const acquisitionDate = user[0].signup_date;
            const cpa = Math.floor(Math.random() * 200) + 20;
            
            await dbRun(
                `INSERT INTO user_acquisitions (user_id, campaign_id, acquisition_channel, acquisition_date, cost_per_acquisition)
                 VALUES (?, ?, ?, ?, ?)`,
                [userId, campaignId, channel, acquisitionDate, cpa]
            );
        }
        console.log('✓ Created user acquisitions');

        // 4. Create Revenue Records (recurring, one-time, and refunds)
        console.log('Creating revenue records...');
        const paidUsers = await dbAll(
            `SELECT id, subscription_tier, signup_date, is_churned, churn_date FROM users WHERE subscription_tier != 'free'`
        );
        
        let revenueCount = 0;
        for (const user of paidUsers) {
            const signupDate = new Date(user.signup_date);
            const today = new Date();
            const endDate = user.is_churned ? new Date(user.churn_date) : today;
            const monthlyPrice = tierPrices[user.subscription_tier];
            
            // Generate monthly recurring revenue from signup date to churn/today
            let currentDate = new Date(signupDate);
            while (currentDate <= endDate) {
                const revenueDate = currentDate.toISOString().split('T')[0];
                
                // Recurring payment
                await dbRun(
                    `INSERT INTO revenue (user_id, amount, revenue_date, subscription_tier, payment_type, is_refund)
                     VALUES (?, ?, ?, ?, ?, ?)`,
                    [user.id, monthlyPrice, revenueDate, user.subscription_tier, 'recurring', 0]
                );
                revenueCount++;
                
                // 10% chance of one-time payment (add-ons, upgrades, etc.)
                if (Math.random() < 0.1) {
                    const oneTimeAmount = Math.floor(Math.random() * 200) + 50;
                    await dbRun(
                        `INSERT INTO revenue (user_id, amount, revenue_date, subscription_tier, payment_type, is_refund)
                         VALUES (?, ?, ?, ?, ?, ?)`,
                        [user.id, oneTimeAmount, revenueDate, user.subscription_tier, 'one_time', 0]
                    );
                    revenueCount++;
                }
                
                currentDate.setMonth(currentDate.getMonth() + 1);
            }
            
            // 5% of users get a refund at some point
            if (Math.random() < 0.05) {
                const refundDate = randomDate(180);
                const refundAmount = monthlyPrice;
                const refundReasons = ['dissatisfied', 'technical_issues', 'billing_error', 'accidental_charge'];
                
                await dbRun(
                    `INSERT INTO revenue (user_id, amount, revenue_date, subscription_tier, payment_type, is_refund, refund_reason)
                     VALUES (?, ?, ?, ?, ?, ?, ?)`,
                    [user.id, -refundAmount, refundDate, user.subscription_tier, 'recurring', 1, randomChoice(refundReasons)]
                );
                revenueCount++;
            }
        }
        console.log(`✓ Created ${revenueCount} revenue records (recurring, one-time, and refunds)`);

        // 5. Create Login Events (UPDATED: More realistic patterns)
console.log('Creating login events...');
let loginCount = 0;
for (const userId of userIds) {
    const user = await dbAll('SELECT signup_date, is_churned, churn_date, subscription_tier FROM users WHERE id = ?', [userId]);
    const signupDate = new Date(user[0].signup_date);
    const isChurned = user[0].is_churned;
    const churnDate = user[0].churn_date ? new Date(user[0].churn_date) : null;
    const tier = user[0].subscription_tier;
    
    // Different tiers have different login frequencies
    const loginFrequency = {
        'free': 0.4,        // Free users: 40% are inactive
        'basic': 0.3,       // Basic: 30% inactive
        'premium': 0.15,    // Premium: 15% inactive
        'enterprise': 0.1   // Enterprise: 10% inactive
    };
    
    // Some users are inactive (haven't logged in recently)
    const isInactive = Math.random() < (loginFrequency[tier] || 0.3);
    
    // Each user logs in 5-30 times
    const loginCountForUser = Math.floor(Math.random() * 26) + 5;
    for (let i = 0; i < loginCountForUser; i++) {
        let daysAgo;
        
        if (isInactive) {
            // Inactive users: only login between 60-180 days ago
            daysAgo = Math.floor(Math.random() * 120) + 60;
        } else {
            // Active users: login throughout the period, with recent activity
            daysAgo = Math.floor(Math.random() * 180);
            // Bias toward recent logins for active users
            if (Math.random() < 0.4) {
                daysAgo = Math.floor(Math.random() * 30); // 40% chance of login in last 30 days
            }
        }
        
        let loginTime = new Date();
        loginTime.setDate(loginTime.getDate() - daysAgo);
        loginTime.setHours(Math.floor(Math.random() * 24));
        loginTime.setMinutes(Math.floor(Math.random() * 60));
        
        // Ensure login is after signup
        if (loginTime < signupDate) {
            loginTime = new Date(signupDate);
            loginTime.setHours(loginTime.getHours() + Math.floor(Math.random() * 24));
        }
        
        // If churned, don't log in after churn date
        if (isChurned && churnDate && loginTime > churnDate) {
            continue;
        }
        
        await dbRun(
            `INSERT INTO login_events (user_id, login_timestamp)
             VALUES (?, ?)`,
            [userId, loginTime.toISOString()]
        );
        loginCount++;
    }
}
console.log(`✓ Created ${loginCount} login events`);
        // 6. Create Feature Usage (UPDATED: More varied usage patterns)
console.log('Creating feature usage records...');
let featureUsageCount = 0;

// Create much more varied feature usage
// Some features will be very popular, others barely used
const featurePopularity = {
    'dashboard': 0.9,      // 90% of users use this heavily
    'reports': 0.7,        // 70% use this moderately
    'analytics': 0.6,      // 60% use this
    'export': 0.4,         // 40% use this
    'collaboration': 0.3,  // 30% use this
    'integrations': 0.25,  // 25% use this
    'api_access': 0.15,    // 15% use this (premium feature)
    'automation': 0.1      // 10% use this (advanced feature)
};

for (const userId of userIds) {
    // Each feature has different likelihood of being used
    for (const feature of features) {
        const popularity = featurePopularity[feature] || 0.5;
        
        // Randomly decide if user uses this feature based on popularity
        if (Math.random() < popularity) {
            // More popular features get used more times
            const baseUsage = popularity > 0.7 ? 30 : popularity > 0.4 ? 15 : 5;
            const usageCount = Math.floor(Math.random() * baseUsage) + 1;
            const usageDate = randomDate(180);
            
            await dbRun(
                `INSERT INTO feature_usage (user_id, feature_name, usage_count, usage_date)
                 VALUES (?, ?, ?, ?)`,
                [userId, feature, usageCount, usageDate]
            );
            featureUsageCount++;
        }
    }
}
console.log(`✓ Created ${featureUsageCount} feature usage records`);

        // 7. Create Support Tickets
        console.log('Creating support tickets...');
        const ticketSubjects = [
            'Login Issues', 'Billing Question', 'Feature Request', 'Bug Report',
            'Account Access', 'Integration Help', 'Data Export', 'Performance Issue',
            'API Documentation', 'Upgrade Question', 'Cancellation Request', 'Technical Support'
        ];
        
        let ticketCount = 0;
        // 30% of users create support tickets
        const ticketUsers = userIds.slice(0, Math.floor(userIds.length * 0.3));
        for (const userId of ticketUsers) {
            const ticketsForUser = Math.floor(Math.random() * 3) + 1;
            for (let i = 0; i < ticketsForUser; i++) {
                const subject = randomChoice(ticketSubjects);
                const status = randomChoice(['open', 'in_progress', 'resolved', 'closed']);
                const priority = randomChoice(['low', 'medium', 'high', 'urgent']);
                const createdAt = randomDateTime(180);
                
                let resolvedAt = null;
                if (status === 'resolved' || status === 'closed') {
                    const created = new Date(createdAt);
                    created.setHours(created.getHours() + Math.floor(Math.random() * 72));
                    resolvedAt = created.toISOString();
                }
                
                await dbRun(
                    `INSERT INTO support_tickets (user_id, subject, status, priority, created_at, resolved_at)
                     VALUES (?, ?, ?, ?, ?, ?)`,
                    [userId, subject, status, priority, createdAt, resolvedAt]
                );
                ticketCount++;
            }
        }
        console.log(`✓ Created ${ticketCount} support tickets`);

        // 8. Create Funnel Events
        console.log('Creating funnel events...');
        let funnelEventCount = 0;
        
        // Create visitor funnel data
        for (let i = 0; i < 2000; i++) {
            const campaignId = randomChoice(campaignIds);
            const timestamp = randomDateTime(180);
            
            // Visitor (everyone makes it here)
            await dbRun(
                `INSERT INTO funnel_events (campaign_id, event_type, event_timestamp)
                 VALUES (?, ?, ?)`,
                [campaignId, 'visit', timestamp]
            );
            funnelEventCount++;
            
            // 40% convert to signup
            if (Math.random() < 0.4) {
                const userId = randomChoice(userIds);
                const signupTime = new Date(timestamp);
                signupTime.setMinutes(signupTime.getMinutes() + Math.floor(Math.random() * 30));
                
                await dbRun(
                    `INSERT INTO funnel_events (user_id, campaign_id, event_type, event_timestamp)
                     VALUES (?, ?, ?, ?)`,
                    [userId, campaignId, 'signup', signupTime.toISOString()]
                );
                funnelEventCount++;
                
                // 60% of signups start trial
                if (Math.random() < 0.6) {
                    const trialTime = new Date(signupTime);
                    trialTime.setHours(trialTime.getHours() + 1);
                    
                    await dbRun(
                        `INSERT INTO funnel_events (user_id, campaign_id, event_type, event_timestamp)
                         VALUES (?, ?, ?, ?)`,
                        [userId, campaignId, 'trial', trialTime.toISOString()]
                    );
                    funnelEventCount++;
                    
                    // 30% of trials convert to purchase
                    if (Math.random() < 0.3) {
                        const purchaseTime = new Date(trialTime);
                        purchaseTime.setDate(purchaseTime.getDate() + Math.floor(Math.random() * 14));
                        
                        await dbRun(
                            `INSERT INTO funnel_events (user_id, campaign_id, event_type, event_timestamp)
                             VALUES (?, ?, ?, ?)`,
                            [userId, campaignId, 'purchase', purchaseTime.toISOString()]
                        );
                        funnelEventCount++;
                        
                        // 20% of purchases eventually upgrade
                        if (Math.random() < 0.2) {
                            const upgradeTime = new Date(purchaseTime);
                            upgradeTime.setDate(upgradeTime.getDate() + Math.floor(Math.random() * 60));
                            
                            await dbRun(
                                `INSERT INTO funnel_events (user_id, campaign_id, event_type, event_timestamp)
                                 VALUES (?, ?, ?, ?)`,
                                [userId, campaignId, 'upgrade', upgradeTime.toISOString()]
                            );
                            funnelEventCount++;
                        }
                    }
                }
            }
        }
        console.log(`✓ Created ${funnelEventCount} funnel events`);

        console.log('\n✅ Database seeding completed successfully!');
        
        // Print summary statistics
        const stats = await dbAll(`
            SELECT 
                (SELECT COUNT(*) FROM users) as total_users,
                (SELECT COUNT(*) FROM users WHERE is_churned = 1) as churned_users,
                (SELECT COUNT(*) FROM revenue WHERE is_refund = 0) as revenue_records,
                (SELECT COUNT(*) FROM revenue WHERE is_refund = 1) as refund_records,
                (SELECT COUNT(*) FROM revenue WHERE payment_type = 'one_time') as one_time_payments,
                (SELECT COUNT(*) FROM login_events) as login_events,
                (SELECT COUNT(*) FROM feature_usage) as feature_usage_records,
                (SELECT COUNT(*) FROM support_tickets) as support_tickets,
                (SELECT COUNT(*) FROM campaigns) as campaigns,
                (SELECT COUNT(*) FROM funnel_events) as funnel_events
        `);
        
        console.log('\n📊 Database Statistics:');
        console.log('═'.repeat(50));
        console.log(`Total Users:           ${stats[0].total_users}`);
        console.log(`Churned Users:         ${stats[0].churned_users}`);
        console.log(`Revenue Records:       ${stats[0].revenue_records}`);
        console.log(`Refund Records:        ${stats[0].refund_records}`);
        console.log(`One-time Payments:     ${stats[0].one_time_payments}`);
        console.log(`Login Events:          ${stats[0].login_events}`);
        console.log(`Feature Usage Records: ${stats[0].feature_usage_records}`);
        console.log(`Support Tickets:       ${stats[0].support_tickets}`);
        console.log(`Marketing Campaigns:   ${stats[0].campaigns}`);
        console.log(`Funnel Events:         ${stats[0].funnel_events}`);
        console.log('═'.repeat(50));

    } catch (error) {
        console.error('Error seeding database:', error);
        throw error;
    }
}

// Run if called directly
if (require.main === module) {
    seedDatabase()
        .then(() => {
            console.log('\n✨ Seeding complete! You can now start your API server.');
            process.exit(0);
        })
        .catch((err) => {
            console.error('Seeding failed:', err);
            process.exit(1);
        });
}

module.exports = { seedDatabase };