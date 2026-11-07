# AURELIA — Project Plan & Architecture
**Premium Personal Finance Platform for Indian Users**

## 1. Vision & Overview
AURELIA is a commercial-grade, multi-user personal finance platform crafted with Apple-inspired Liquid Glass aesthetics and engineered specifically for the Indian financial ecosystem (INR, Lakhs/Crores, April–March Financial Year, 80C/80D tax planning, PPF, EPF, NPS, SIPs, and Indian bank statement processing).

## 2. Technology Stack
- **Framework**: Next.js 16 (App Router, Turbopack, React 19)
- **Styling**: Tailwind CSS v4, Custom Liquid Glass tokens, CSS backdrop-filter blur/saturate
- **Animations**: Framer Motion
- **Visualizations**: Recharts (Responsive Area, Bar, Pie, Radar charts)
- **Icons**: Lucide React
- **Database & Auth**: Supabase PostgreSQL with Row Level Security (RLS) & Supabase SSR
- **Local Persistence & Demo Mode**: Hydrated LocalStorage Engine with rich pre-seeded Indian data
- **Monetary Math**: Decimal.js for floating-point error-free calculations
- **AI Financial Intelligence**: Google Gemini API route with local contextual rule-based financial reasoning engine fallback

## 3. Core Modules & Specifications
1. **Executive Dashboard**: Net worth breakdown, monthly cash flow, safe-to-spend metric, financial health score, dynamic alerts.
2. **Transaction & Accounts Ledger**: Multi-account support (Savings, Current, Credit Cards, Demat, Cash), category tagging, search, filters.
3. **Spending Analytics & Leak Detection**: Category-wise spend, month-over-month trends, anomaly detection, micro-spend leakage identifier.
4. **Budget Management**: Category and overall limits, rollover tracking, 80% warning alerts.
5. **Savings Goals & Emergency Fund Planner**: Runway calculator, milestone tracking, target timelines.
6. **Investment Portfolio**: Mutual funds, Indian direct stocks, Gold/SGB, PPF (7.1% EEE), EPF (8.25%), NPS Tier-1, FDs.
7. **SIP Tracker & Step-Up Calculator**: Monthly compounding, tenure projections, annual step-up return model.
8. **Liabilities & EMI Amortization**: Reducing-balance loan tracker, interest/principal breakdown, prepayment simulator.
9. **Subscription & Recurring Payment Tracker**: Renewal alerts, billing frequencies, unused subscription warnings.
10. **Financial Calendar**: Interactive monthly timeline of SIPs, EMIs, credit card statement/due dates, and salary credits.
11. **AI Financial Assistant**: Live context-injected assistant analyzing user records, answering tax questions, and offering spending tips.
12. **Financial Health Score**: 5-pillar composite scoring (Savings rate, Emergency runway, Debt-to-income, Investment ratio, Budget discipline).
13. **Reports & Import/Export**: Custom Indian bank CSV parser, CSV export, print/PDF statement generation.
14. **Freemium Monetization**: Free tier vs Premium tier (₹199/month, ₹1,499/year), pricing page, subscription checkout simulation.

## 4. Security & Compliance
- Supabase Row Level Security on all 12 tables ensuring zero data cross-contamination.
- Zero secrets committed to source.
- Accurate INR formatting without rounding issues.
- Strict disclaimers that AI advice is educational and not regulated SEBI investment advice.
