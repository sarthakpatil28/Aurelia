# AURELIA — Technical Decisions

## ADR-001: Next.js App Router
**Decision:** Use App Router (not Pages Router)  
**Rationale:** Server Components reduce client bundle; nested layouts simplify the dashboard shell; streaming enables better loading states.  
**Trade-off:** Slightly steeper learning curve; some third-party libraries need `'use client'` directives.

## ADR-002: Supabase over custom backend
**Decision:** Use Supabase for auth, database, and storage  
**Rationale:** Hosted PostgreSQL with RLS eliminates custom auth code; TypeScript types auto-generated from schema; free tier sufficient for early users.  
**Trade-off:** Vendor lock-in. Mitigated by using standard SQL and keeping business logic in the application layer.

## ADR-003: decimal.js for all monetary math
**Decision:** All monetary values stored and computed as decimal.js Decimal instances  
**Rationale:** IEEE 754 double-precision cannot represent ₹0.10 exactly. Financial applications must avoid floating-point rounding errors.  
**Implementation:** `new Decimal(amount).plus(new Decimal(other)).toNumber()` everywhere; never use `+` or `*` on raw floats for money.

## ADR-004: INR as default currency, Intl.NumberFormat
**Decision:** Use `Intl.NumberFormat('en-IN', {style:'currency', currency:'INR'})`  
**Rationale:** Produces correct Indian number grouping (lakhs and crores). Also supports compact notation (₹1.5L, ₹3.2Cr).  
**Future-proofing:** Currency is configurable per-profile; formatters accept a currency code parameter.

## ADR-005: Indian Financial Year (April–March)
**Decision:** All annual aggregations use FY April–March by default  
**Rationale:** Indian income tax, mutual fund, and investment reporting follows this convention.  
**Implementation:** `financial_year_start` (month index, default 3=April) stored per profile. `getFinancialYear()` in date formatters computes FY boundaries.

## ADR-006: RLS-first security model
**Decision:** Row Level Security policies on all Supabase tables; server-side validation with Zod  
**Rationale:** Frontend-only filtering is trivially bypassed. RLS ensures users cannot access other users' data even if API routes are compromised.  
**Implementation:** Every policy uses `auth.uid() = user_id`. Service role key only used in server-side API routes and never exposed to the browser.

## ADR-007: Liquid Glass design system
**Decision:** Custom CSS utility classes + Tailwind tokens for glass effects  
**Rationale:** Tailwind's utility classes alone cannot express `backdrop-filter` composites. Custom CSS variables (--glass-bg, --glass-blur) enable theme switching.  
**Accessibility:** Sufficient contrast maintained (WCAG AA). `prefers-reduced-motion` disables animations.

## ADR-008: Framer Motion for animations
**Decision:** framer-motion for all transitions and micro-interactions  
**Rationale:** Declarative animation API; integrates with React; provides `AnimatePresence` for exit animations.  
**Performance:** Heavy animation only on key interactions. Reduced-motion CSS media query disables animations system-wide.

## ADR-009: XIRR computation approach
**Decision:** Newton-Raphson iteration with dated cash flows  
**Rationale:** XIRR is the standard for mutual fund return calculation in India (AMFI-mandated). Only computed when ≥2 dated cash flows exist.  
**Safety:** Computation runs client-side; results labeled as estimates. No external API calls for investment math.

## ADR-010: AI Financial Assistant with Gemini
**Decision:** Google Gemini API with structured financial context object  
**Rationale:** Gemini API provides strong reasoning. Context is sanitized and limited to the authenticated user's aggregated data. No raw SQL is sent. No PII beyond amounts and categories.  
**Boundaries:** AI provides educational insights only. Responses include disclaimer that this is not regulated investment advice. Never claims to access live bank feeds.

## ADR-011: PDF export via jsPDF + html2canvas
**Decision:** Client-side PDF generation  
**Rationale:** No server resources required; user's financial data never leaves their browser for PDF generation.  
**Trade-off:** Large reports may be slow on low-end devices. Mitigated by paginating reports.

## ADR-012: Numeric precision in PostgreSQL
**Decision:** `numeric(15,2)` for all monetary columns; `numeric(20,6)` for unit quantities; `numeric(15,4)` for prices  
**Rationale:** Prevents silent truncation in the database; matches decimal.js precision on the application side.

## ADR-013: Demo data strategy
**Decision:** No mock data in production. Demo accounts seeded separately via a CLI seed script.  
**Rationale:** Real users must see only their actual data. Demo mode uses clearly labeled test accounts.
