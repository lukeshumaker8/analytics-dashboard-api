-- Users table (UPDATED: added churn fields)
CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    subscription_tier TEXT NOT NULL CHECK(subscription_tier IN ('free', 'basic', 'premium', 'enterprise')),
    country TEXT,
    state TEXT,
    city TEXT,
    latitude REAL,
    longitude REAL,
    signup_date DATE NOT NULL,
    is_churned INTEGER DEFAULT 0 CHECK(is_churned IN (0, 1)),
    churn_date DATE,
    churn_reason TEXT CHECK(churn_reason IN ('price', 'features', 'support', 'competitor', 'no_longer_needed', 'other')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Monthly revenue table (UPDATED: added payment_type and refund support)
CREATE TABLE revenue (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    revenue_date DATE NOT NULL,
    subscription_tier TEXT NOT NULL,
    payment_type TEXT NOT NULL CHECK(payment_type IN ('recurring', 'one_time')) DEFAULT 'recurring',
    is_refund INTEGER DEFAULT 0 CHECK(is_refund IN (0, 1)),
    refund_reason TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Login events for tracking frequency
CREATE TABLE login_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    login_timestamp DATETIME NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Feature usage tracking
CREATE TABLE feature_usage (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    feature_name TEXT NOT NULL,
    usage_count INTEGER DEFAULT 1,
    usage_date DATE NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Support tickets
CREATE TABLE support_tickets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    subject TEXT NOT NULL,
    status TEXT NOT NULL CHECK(status IN ('open', 'in_progress', 'resolved', 'closed')),
    priority TEXT CHECK(priority IN ('low', 'medium', 'high', 'urgent')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    resolved_at DATETIME,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Marketing campaigns
CREATE TABLE campaigns (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    channel TEXT NOT NULL CHECK(channel IN ('email', 'social', 'search', 'display', 'referral')),
    start_date DATE NOT NULL,
    end_date DATE,
    budget DECIMAL(10, 2),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Conversion funnel events
CREATE TABLE funnel_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    campaign_id INTEGER,
    event_type TEXT NOT NULL CHECK(event_type IN ('visit', 'signup', 'trial', 'purchase', 'upgrade')),
    event_timestamp DATETIME NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (campaign_id) REFERENCES campaigns(id)
);

-- User acquisition tracking
CREATE TABLE user_acquisitions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    campaign_id INTEGER,
    acquisition_channel TEXT NOT NULL,
    acquisition_date DATE NOT NULL,
    cost_per_acquisition DECIMAL(10, 2),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (campaign_id) REFERENCES campaigns(id)
);

-- Indexes for common queries
CREATE INDEX idx_revenue_date ON revenue(revenue_date);
CREATE INDEX idx_revenue_user ON revenue(user_id);
CREATE INDEX idx_revenue_type ON revenue(payment_type);
CREATE INDEX idx_revenue_refund ON revenue(is_refund);
CREATE INDEX idx_login_user ON login_events(user_id);
CREATE INDEX idx_login_timestamp ON login_events(login_timestamp);
CREATE INDEX idx_feature_usage_date ON feature_usage(usage_date);
CREATE INDEX idx_funnel_events_type ON funnel_events(event_type);
CREATE INDEX idx_users_signup ON users(signup_date);
CREATE INDEX idx_users_tier ON users(subscription_tier);
CREATE INDEX idx_users_churned ON users(is_churned);
CREATE INDEX idx_users_churn_date ON users(churn_date);