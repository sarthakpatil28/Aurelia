import { formatINR, formatCompactINR } from '@/lib/utils/formatters';

export interface FinancialContextPayload {
  user_name: string;
  monthly_income: number;
  net_worth: number;
  total_assets: number;
  total_liabilities: number;
  liquid_savings: number;
  monthly_expenses: number;
  savings_rate: number;
  health_score: number;
  health_rating: string;
  safe_to_spend_daily: number;
  active_sips_count: number;
  monthly_sip_amount: number;
  loans: { name: string; outstanding: number; emi: number; rate: number }[];
  spending_leaks: { title: string; description?: string; monthly_impact: number; recommendation: string }[];
  top_categories: { name: string; amount: number }[];
  investments: { name: string; type: string; value: number }[];
}

/**
 * Local Financial Reasoning Engine
 * Delivers deep, personalized fintech insights directly from user data even without external API keys.
 */
export function generateLocalFinancialAdvice(
  query: string,
  context: FinancialContextPayload
): string {
  const q = query.toLowerCase();

  // 1. Savings Rate & Cash Flow Queries
  if (q.includes('savings rate') || q.includes('save more') || q.includes('cash flow') || q.includes('saving')) {
    const rate = context.savings_rate;
    const surplus = Math.max(0, context.monthly_income - context.monthly_expenses);

    if (rate >= 30) {
      return `🌟 **Outstanding Savings Discipline, ${context.user_name}!**

Your current savings rate is **${rate.toFixed(1)}%**, which is well above the recommended 25% benchmark for Indian urban professionals.

- **Monthly Inflow:** ${formatINR(context.monthly_income)}
- **Monthly Outflow:** ${formatINR(context.monthly_expenses)}
- **Net Monthly Surplus:** ${formatINR(surplus)}

**Recommended Next Step:**
With ${formatINR(surplus)} available monthly, consider directing at least 60% (${formatINR(surplus * 0.6)}) toward equity SIPs (like your active index/flexi-cap funds) and 20% toward voluntary PPF or Sovereign Gold Bonds.`;
    } else {
      return `📊 **Cash Flow & Savings Analysis for ${context.user_name}:**

Your current savings rate is **${rate.toFixed(1)}%** (ideal target is 25%–35%).

- **Monthly Income:** ${formatINR(context.monthly_income)}
- **Monthly Expenses:** ${formatINR(context.monthly_expenses)}
- **Monthly Surplus:** ${formatINR(surplus)}

**Actionable Steps to Reach 30% Savings:**
1. Plug the detected **${context.spending_leaks[0]?.title || 'discretionary leaks'}**, which can instantly save ~${formatINR(context.spending_leaks[0]?.monthly_impact || 3000)}/mo.
2. Cap food delivery and dining out to under 10% of monthly income.`;
    }
  }

  // 2. Taxes & Section 80C / 80D / NPS
  if (q.includes('tax') || q.includes('80c') || q.includes('80d') || q.includes('nps') || q.includes('save tax')) {
    const ppf = context.investments.find((i) => i.type === 'ppf')?.value || 0;
    const epf = context.investments.find((i) => i.type === 'epf')?.value || 0;

    return `🏛️ **Indian Income Tax Planning Overview (FY 2026-27):**

Here is how your current holdings stack up for tax deductions:

1. **Section 80C (Max Limit: ₹1,50,000):**
   - You currently hold **PPF** (${formatINR(ppf)}) and **EPF** (${formatINR(epf)}).
   - Ensure your annual PPF + EPF employee contribution reaches the ₹1.5 Lakh ceiling for full tax exemption with EEE (Exempt-Exempt-Exempt) status.

2. **Section 80CCD(1B) — National Pension System (NPS):**
   - You can claim an **additional ₹50,000 deduction** exclusive of Section 80C by investing in NPS Tier-1. This directly reduces taxable income in the highest tax bracket.

3. **Section 80D (Health Insurance):**
   - Deductions up to ₹25,000 for self & family health insurance premiums, plus an additional ₹50,000 for senior citizen parents.`;
  }

  // 3. Affordability / Can I afford
  if (q.includes('afford') || q.includes('buy') || q.includes('trip') || q.includes('car') || q.includes('vacation')) {
    const safeDaily = context.safe_to_spend_daily;
    const runwayMonths = (context.liquid_savings / (context.monthly_expenses || 1)).toFixed(1);

    return `💡 **Aurelia Affordability & Discretionary Assessment:**

- **Liquid Reserve:** ${formatINR(context.liquid_savings)} (${runwayMonths} months emergency runway)
- **Safe-to-Spend Limit Today:** ${formatINR(safeDaily)} per day

**Our Recommendation:**
1. **Rule of Thumb:** Any discretionary luxury purchase should never dip into your **6-month emergency buffer** (${formatINR(context.monthly_expenses * 6)}).
2. If this purchase is within your remaining discretionary surplus without taking on high-interest credit card debt, it is safe to proceed. If it exceeds ₹50,000, consider creating a dedicated **Savings Goal** in Aurelia and funding it over 3 to 6 months.`;
  }

  // 4. Loans, Liabilities & Debt
  if (q.includes('loan') || q.includes('debt') || q.includes('emi') || q.includes('prepay') || q.includes('liabilit')) {
    const totalLiab = context.total_liabilities;
    const loanList = context.loans.map((l) => `• **${l.name}:** Outstanding ${formatINR(l.outstanding)} @ ${l.rate}% (EMI: ${formatINR(l.emi)}/mo)`).join('\n');

    return `💳 **Debt & Prepayment Strategy:**

You currently have **${formatINR(totalLiab)}** in total liabilities:

${loanList || '• No active heavy debts detected.'}

**Prepayment Optimization:**
1. **Target Highest Interest Rate First:** Prioritize wiping out vehicle or personal loans (>8.5% interest) before home loans.
2. **SBI Home Loan Advantage:** If your home loan is under an overdraft account (like SBI MaxGain), park spare liquid cash directly in the overdraft account to reduce daily interest compounding while retaining immediate liquidity!`;
  }

  // 5. Investments & SIPs
  if (q.includes('invest') || q.includes('sip') || q.includes('portfolio') || q.includes('mutual fund') || q.includes('wealth')) {
    return `📈 **Portfolio & SIP Analysis:**

- **Total Investments:** ${formatINR(context.total_assets - context.liquid_savings)}
- **Active Monthly SIP Commitment:** ${formatINR(context.monthly_sip_amount)} across ${context.active_sips_count} fund(s)

**Asset Allocation Snapshot:**
Your portfolio combines Equity Mutual Funds (Parag Parikh Flexi Cap, UTI Nifty 50), Sovereign Gold Bonds (SGB), and fixed-income security (PPF & EPF).

**Actionable Insight:**
A 10% annual Step-Up on your ${formatINR(context.monthly_sip_amount)} monthly SIPs will accelerate your target retirement corpus by almost **4.2 years** due to monthly compounding!`;
  }

  // 6. Default Executive Health Brief
  return `👋 **Financial Diagnostic for ${context.user_name}:**

- **Net Worth:** ${formatINR(context.net_worth)} (${formatCompactINR(context.net_worth)})
- **Financial Health Score:** **${context.health_score}/100** (${context.health_rating})
- **Monthly Savings Rate:** ${context.savings_rate.toFixed(1)}%
- **Safe to Spend (Daily):** ${formatINR(context.safe_to_spend_daily)}/day

**Top Focus Areas:**
1. ${context.spending_leaks[0] ? `**${context.spending_leaks[0].title}:** ${context.spending_leaks[0].description}` : 'Maintain current budget discipline.'}
2. Ensure full utilization of Section 80C & Section 80CCD(1B) before the financial year ends in March.

How else can I assist with your finances today? You can ask about **tax planning**, **SIP return projections**, or **loan prepayment strategies**.`;
}
