# Aurelia — Intelligent Personal Finance Platform

<div align="center">
  <img src="public/aurelia-logo.png" alt="Aurelia" width="80" height="80" />
  <h3>Your Financial Command Center</h3>
  <p>A premium personal finance management platform built for India</p>

  ![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)
  ![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
  ![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-38bdf8?logo=tailwind-css)
  ![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ecf8e?logo=supabase)
  ![Vercel](https://img.shields.io/badge/Deployed-Vercel-black?logo=vercel)
</div>

---

## Features

### 💰 Financial Command Center
Complete financial overview — net worth, assets, liabilities, income, expenses, savings rate, and investment portfolio.

### 📊 Smart Transaction Management
Add income, expenses, and transfers. Categorize with 25+ built-in categories. Filter by date, category, payment method. Import/export CSV.

### 🧠 Spending Intelligence
Deep analysis of where your money goes. Category trends, merchant analysis, month-over-month comparisons, spending anomaly detection.

### 🎯 Budget Management
Monthly and yearly budgets per category. Real-time tracking, progress indicators, overspending alerts, budget recommendations.

### 🏆 Savings Goals
Track multiple financial goals — emergency fund, vacation, vehicle, house, retirement. With progress visualizations and monthly contribution planning.

### 📈 Investment Portfolio
Track mutual funds, stocks, ETFs, FDs, gold, PPF, EPF, NPS, and more. Portfolio allocation, performance analysis, XIRR calculation.

### 🔄 SIP Tracker
Manage all your SIPs in one place. Upcoming SIP calendar, performance tracking, SIP calculator with future projections.

### 💳 Debt Management
Track loans and EMIs. Repayment progress, avalanche vs snowball strategy comparisons, payoff date projections.

### 🔔 Subscriptions & Recurring
Track all recurring payments and subscriptions. Renewal reminders, annual cost analysis.

### 📅 Financial Calendar
Unified view of upcoming bills, SIPs, EMIs, subscriptions, and goal milestones.

### 🤖 AI Financial Assistant
Ask questions about your finances in plain language. Powered by Gemini AI with your actual financial data as context.

### 📄 Financial Reports
Monthly and yearly statements, downloadable in CSV and PDF.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript 5 |
| Styling | Tailwind CSS + Custom Liquid Glass Design System |
| Animations | Framer Motion |
| Charts | Recharts |
| Database | Supabase PostgreSQL |
| Auth | Supabase Auth |
| AI | Google Gemini API |
| Hosting | Vercel |
| Math | decimal.js (monetary precision) |

---

## Getting Started

### Prerequisites
- Node.js 18+
- A Supabase project
- A Google Gemini API key

### Quick Start

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/aurelia.git
cd aurelia

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with your Supabase and Gemini credentials

# Run the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

See [SETUP_GUIDE.md](./SETUP_GUIDE.md) for detailed setup instructions including Supabase database setup.

---

## Database Setup

Run the SQL from [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) in your Supabase SQL Editor, in order:
1. Extensions
2. Tables
3. Indexes
4. RLS policies
5. Triggers
6. Seed data (categories)

---

## Environment Variables

```bash
NEXT_PUBLIC_SUPABASE_URL=        # Your Supabase project URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=   # Supabase anon key (safe for client)
SUPABASE_SERVICE_ROLE_KEY=       # Supabase service role key (server only!)
GEMINI_API_KEY=                  # Google Gemini API key (server only!)
NEXT_PUBLIC_APP_URL=             # Your app URL
```

---

## Security

- Row Level Security (RLS) on all database tables
- All mutations validated server-side with Zod
- Service role key never exposed to the browser
- No sensitive data in client-side code or logs
- Rate limiting on sensitive API endpoints
- HTTPS-only in production (enforced by Vercel)

---

## Project Structure

```
aurelia/
├── app/               # Next.js App Router pages and API routes
│   ├── (auth)/        # Authentication pages
│   ├── (dashboard)/   # Protected dashboard pages
│   └── api/           # API route handlers
├── components/        # Reusable React components
│   ├── ui/            # Design system primitives
│   ├── charts/        # Chart components
│   └── layout/        # Navigation and layout
├── lib/               # Business logic, utilities, calculations
│   ├── calculations/  # Financial math (net worth, health score, XIRR)
│   ├── formatters/    # Currency and date formatting
│   ├── supabase/      # Supabase client configuration
│   └── validators/    # Zod schemas
├── types/             # TypeScript type definitions
└── supabase/          # Database migrations
```

---

## Development Notes

- **Currency:** INR (₹) with Indian number formatting (lakhs/crores)
- **Financial Year:** April–March (configurable per user)
- **Monetary Math:** All calculations use `decimal.js` to avoid floating-point errors
- **AI Assistant:** Uses Gemini API with sanitized user data context — never sends raw PII or SQL
- **Demo Data:** Use seed scripts only — never fabricate data in production

---

## License

MIT License — see [LICENSE](./LICENSE)

---

## Disclaimer

Aurelia is a personal finance tracking tool, not a regulated financial advisor. Investment projections are educational estimates only, not guaranteed returns. Always consult a certified financial advisor for personalized investment advice.
