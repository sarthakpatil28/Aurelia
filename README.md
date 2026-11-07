# AURELIA — Intelligent Personal Finance Platform for India

![Aurelia Preview](https://raw.githubusercontent.com/user/aurelia/main/public/banner.png)

A commercial-grade personal wealth management and financial intelligence platform designed specifically for the Indian financial ecosystem. Engineered with Apple-inspired Liquid Glass aesthetics, accurate monetary arithmetic, Indian tax laws (80C, 80D, NPS), mutual fund SIP modeling, loan amortization, and real-time AI financial advice.

---

## ✨ Features & Architecture

1. **Executive Command Center**: Real-time Net Worth, Total Assets vs Debt, Inflow vs Outflow, Daily Safe-to-Spend indicator, and 5-pillar Financial Health Score (0–100).
2. **Multi-Account Vault**: Manage HDFC/ICICI savings accounts, Demat equity brokerages (Zerodha), cash wallets, and credit cards with utilization percentages.
3. **Transactions Ledger & Indian Bank CSV Parser**: Support for HDFC, ICICI, SBI, Axis Bank statement imports, auto-categorization, search, and one-click CSV export.
4. **Spending Forensics & Leak Detection**: Identifies micro-transactions (<₹250 UPI payments), overlapping entertainment subscriptions, and food delivery surges with quantified monthly savings recommendations.
5. **Enveloped Category Budgeting**: Monthly limits, 80% threshold warnings, and unspent surplus rollover.
6. **Emergency Reserve & Goal Planner**: Calculates exact months of living expense runway (ideal 6-month buffer) with direct contribution tracking.
7. **Investment Portfolio**: Mutual Funds, direct Indian equities, Sovereign Gold Bonds (SGB), PPF (7.1% EEE), EPF (8.25%), NPS Tier-1, and FDs with asset allocation breakdown.
8. **SIP & Step-Up Compounding Calculator**: Interactive monthly compounding model with annual step-up percentage simulations.
9. **Loan Amortization & Prepayment Simulator**: Reducing-balance loan engine showing total interest saved and months shaved off tenure.
10. **Recurring Subscriptions Tracker**: Prevents silent subscription leaks across OTT, SaaS, and utilities.
11. **Financial Calendar**: Interactive monthly timeline of EMI auto-debits, SIP execution days, card statement deadlines, and salary credits.
12. **AI Financial Assistant**: Ingests actual portfolio data to answer personalized questions regarding affordability, tax planning, and cash flow optimization (powered by Google Gemini API with intelligent local fallback).
13. **Audit Statements & Tax Reports**: Section 80C & Section 80CCD(1B) utilization summaries with instant Print / Save as PDF capability.
14. **Freemium Monetization Model**: Free vs Premium tier architecture (₹199/month or ₹1,499/year) with simulated Razorpay/UPI sandbox checkout.

---

## 🛠️ Technology Stack

- **Framework**: Next.js 16 (App Router, Turbopack, React 19)
- **Styling**: Tailwind CSS v4 with custom Liquid Glass design tokens
- **Animations**: Framer Motion
- **Visualizations**: Recharts
- **Database & Auth**: Supabase PostgreSQL with Row Level Security (RLS) & Supabase SSR
- **Local Vault**: Hydrated LocalStorage Engine with rich pre-seeded Indian data
- **Monetary Math**: Decimal.js
- **AI Intelligence**: Google Gemini API (`gemini-1.5-flash`) + Local Financial Reasoning Engine

---

## 🚀 Quick Start

```bash
# Clone repository
git clone https://github.com/YOUR_USERNAME/aurelia.git
cd aurelia

# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

---

## 📋 Database & Security

Run the SQL script in `supabase_schema.sql` inside your Supabase project's SQL Editor to set up all 12 tables, triggers, and Row Level Security policies.

See [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) for step-by-step production instructions.
