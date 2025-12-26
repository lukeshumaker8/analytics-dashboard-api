# Analytics Dashboard - Backend API

A Node.js/Express REST API with SQLite database for a full-stack analytics dashboard featuring revenue tracking, user metrics, marketing analytics, and more.

## 🚀 Features

- **User Management**: 500+ users with subscription tiers and churn tracking
- **Revenue Analytics**: Monthly recurring revenue, one-time payments, and refunds
- **Usage Metrics**: Login frequency, feature usage patterns, and support tickets
- **Marketing Data**: Campaign performance, conversion funnels, and acquisition channels
- **6 Months of Sample Data**: Realistic historical data for testing and development

## 📋 Prerequisites

- [Node.js](https://nodejs.org/) (v14 or higher)
- npm (comes with Node.js)

## 🛠️ Installation

1. **Clone the repository**
```bash
   git clone <your-repo-url>
   cd analytics-dashboard-api
```

2. **Install dependencies**
```bash
   npm install
```

3. **Set up environment variables**
   
   Create a `.env` file in the root directory:
```
   PORT=3001
   NODE_ENV=development
```

4. **Initialize the database**
```bash
   npm run init-db
```

5. **Seed the database with sample data**
```bash
   npm run seed
```
   
   This creates:
   - 500 users across 4 subscription tiers
   - 6 months of revenue data
   - Realistic login and feature usage patterns
   - 20 marketing campaigns with funnel data
   - Support tickets and engagement metrics

## 🎯 Available Scripts

- `npm start` - Start the production server
- `npm run dev` - Start the development server with auto-reload (nodemon)
- `npm run init-db` - Initialize the database schema
- `npm run seed` - Populate database with sample data
- `npm run reset-db` - Reset and reseed the database (init + seed)

## 📡 API Endpoints

### Users
- `GET /api/users` - Get all users (supports filtering by tier, country, limit)
- `GET /api/users/:id` - Get single user by ID

### Revenue
- `GET /api/revenue/trends` - Revenue trends over time (supports date range and tier filtering)
- `GET /api/revenue/by-tier` - Revenue breakdown by subscription tier
- `GET /api/revenue/by-type` - Revenue by payment type (recurring vs one-time, with refunds)

### Analytics
- `GET /api/analytics/engagement` - User engagement metrics by tier
- `GET /api/analytics/features` - Feature usage statistics (supports date filtering)
- `GET /api/analytics/geography` - Geographic distribution of users
- `GET /api/analytics/churn` - Churn analysis by tier and reason
- `GET /api/analytics/refunds` - Refund analysis over time

### Marketing
- `GET /api/marketing/funnel` - Conversion funnel data (supports date filtering)
- `GET /api/marketing/campaigns` - Campaign performance metrics (supports date filtering)
- `GET /api/marketing/channels` - Acquisition channel performance (supports date filtering)
- `GET /api/marketing/cohorts` - Cohort analysis and retention rates

### Health Check
- `GET /api/health` - API health status

## 🗃️ Database Schema

The SQLite database includes these tables:

- **users** - User profiles with subscription tiers, location, and churn status
- **revenue** - Revenue transactions (recurring, one-time, refunds)
- **login_events** - User login history
- **feature_usage** - Feature usage tracking
- **support_tickets** - Customer support tickets
- **campaigns** - Marketing campaigns
- **funnel_events** - Conversion funnel tracking
- **user_acquisitions** - User acquisition data by channel

## 🔧 Configuration

### Port Configuration
Default port is 3001. Change in `.env`:
```
PORT=3001
```

### Database Location
The SQLite database file is stored at:
```
/database/analytics.db
```

## 📊 Sample Data Overview

The seeded database contains:
- **500 users** (15% churned for paid tiers)
- **4 subscription tiers**: Free, Basic ($29), Premium ($99), Enterprise ($299)
- **6 months** of historical data
- **20 marketing campaigns** across 5 channels
- **2000+ conversion funnel events**
- **Varied feature usage patterns** (8 tracked features)
- **Realistic login patterns** (40-60% engagement rate)

## 🐛 Troubleshooting

### Database Issues
If you encounter database errors:
```bash
npm run reset-db
```

### Port Already in Use
If port 3001 is already in use, change the PORT in `.env` or kill the process:
```bash
# Windows
netstat -ano | findstr :3001
taskkill /PID <PID> /F
```

## 📝 Development Notes

- The API uses SQLite for simplicity - no external database server required
- All dates are stored in ISO 8601 format
- Foreign keys are enabled for data integrity
- Indexes are created for common query patterns

## 🚀 Deployment

For production deployment, consider:
1. Using a more robust database (PostgreSQL, MySQL)
2. Adding authentication/authorization
3. Implementing rate limiting
4. Adding request logging
5. Setting up CORS appropriately
6. Using environment-specific configurations

## 📄 License

This project is for educational/portfolio purposes.
