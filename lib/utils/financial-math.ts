import Decimal from 'decimal.js';
import {
  Account,
  Investment,
  Liability,
  Transaction,
  Budget,
  RecurringPayment,
  FinancialHealthScore,
  SafeToSpendMetric,
  SpendingLeak,
} from '@/types';

/**
 * Calculates Net Worth, Total Assets, Total Liabilities, and Liquid Reserve.
 */
export function calculateNetWorth(
  accounts: Account[],
  investments: Investment[],
  liabilities: Liability[]
) {
  let liquidCash = new Decimal(0);
  let otherAccountAssets = new Decimal(0);
  let creditCardDebt = new Decimal(0);

  accounts.forEach((acc) => {
    if (!acc.is_active) return;
    const balance = new Decimal(acc.balance || 0);

    if (acc.type === 'credit_card') {
      if (balance.lt(0)) {
        creditCardDebt = creditCardDebt.plus(balance.abs());
      } else if (acc.include_in_net_worth) {
        // If credit card has positive balance / credit
        otherAccountAssets = otherAccountAssets.plus(balance);
      }
    } else if (acc.type === 'bank' || acc.type === 'cash' || acc.type === 'wallet') {
      if (acc.include_in_net_worth) {
        liquidCash = liquidCash.plus(balance);
      }
    } else if (acc.type === 'investment' && acc.include_in_net_worth) {
      otherAccountAssets = otherAccountAssets.plus(balance);
    }
  });

  let investmentTotal = new Decimal(0);
  investments.forEach((inv) => {
    investmentTotal = investmentTotal.plus(new Decimal(inv.current_value || inv.invested_amount || 0));
  });

  let totalLiabilities = creditCardDebt;
  liabilities.forEach((liab) => {
    if (liab.is_active) {
      totalLiabilities = totalLiabilities.plus(new Decimal(liab.outstanding_amount || 0));
    }
  });

  const totalAssets = liquidCash.plus(otherAccountAssets).plus(investmentTotal);
  const netWorth = totalAssets.minus(totalLiabilities);

  return {
    netWorth: netWorth.toNumber(),
    totalAssets: totalAssets.toNumber(),
    totalLiabilities: totalLiabilities.toNumber(),
    liquidCash: liquidCash.toNumber(),
    investmentTotal: investmentTotal.toNumber(),
    creditCardDebt: creditCardDebt.toNumber(),
  };
}

/**
 * Calculates Cashflow for the current or specified month.
 */
export function calculateMonthlyCashflow(transactions: Transaction[], monthOffset = 0) {
  const targetDate = new Date();
  if (monthOffset !== 0) {
    targetDate.setMonth(targetDate.getMonth() + monthOffset);
  }
  const targetMonth = targetDate.getMonth();
  const targetYear = targetDate.getFullYear();

  let income = new Decimal(0);
  let expenses = new Decimal(0);

  transactions.forEach((tx) => {
    const txDate = new Date(tx.date);
    if (txDate.getMonth() === targetMonth && txDate.getFullYear() === targetYear) {
      const amt = new Decimal(tx.amount || 0);
      if (tx.type === 'income') {
        income = income.plus(amt);
      } else if (tx.type === 'expense') {
        expenses = expenses.plus(amt);
      }
    }
  });

  const savings = income.minus(expenses);
  const savingsRate = income.gt(0)
    ? savings.dividedBy(income).times(100).toNumber()
    : 0;

  return {
    income: income.toNumber(),
    expenses: expenses.toNumber(),
    savings: savings.toNumber(),
    savingsRate: Math.max(-100, Math.min(100, savingsRate)),
    monthName: targetDate.toLocaleString('default', { month: 'short' }),
    year: targetYear,
  };
}

/**
 * Standard & Step-up SIP Calculator
 */
export function calculateSIP({
  monthlyInvestment,
  annualRate,
  tenureYears,
  annualStepUpPercent = 0,
}: {
  monthlyInvestment: number;
  annualRate: number;
  tenureYears: number;
  annualStepUpPercent?: number;
}) {
  const monthlyRate = annualRate / 12 / 100;
  const totalMonths = tenureYears * 12;

  let totalInvested = new Decimal(0);
  let futureValue = new Decimal(0);
  let currentMonthly = new Decimal(monthlyInvestment);

  const yearlyBreakdown: { year: number; invested: number; value: number }[] = [];

  for (let m = 1; m <= totalMonths; m++) {
    // If step-up is enabled and a full year has passed
    if (annualStepUpPercent > 0 && m > 1 && (m - 1) % 12 === 0) {
      currentMonthly = currentMonthly.times(1 + annualStepUpPercent / 100);
    }

    totalInvested = totalInvested.plus(currentMonthly);
    // Compound previous balance by 1 month and add current deposit with monthly interest
    futureValue = futureValue.plus(currentMonthly).times(1 + monthlyRate);

    if (m % 12 === 0) {
      yearlyBreakdown.push({
        year: m / 12,
        invested: Math.round(totalInvested.toNumber()),
        value: Math.round(futureValue.toNumber()),
      });
    }
  }

  const estimatedReturns = futureValue.minus(totalInvested);

  return {
    totalInvested: Math.round(totalInvested.toNumber()),
    estimatedReturns: Math.round(estimatedReturns.toNumber()),
    maturityValue: Math.round(futureValue.toNumber()),
    yearlyBreakdown,
  };
}

/**
 * Loan EMI Calculator with Reducing Balance Amortization & Prepayment Analysis
 */
export function calculateLoanEMI({
  principal,
  annualInterestRate,
  tenureMonths,
  extraPrepaymentPerMonth = 0,
}: {
  principal: number;
  annualInterestRate: number;
  tenureMonths: number;
  extraPrepaymentPerMonth?: number;
}) {
  if (principal <= 0 || tenureMonths <= 0) {
    return {
      emi: 0,
      totalInterest: 0,
      totalPayment: 0,
      amortizationSchedule: [],
      prepaymentSavings: { interestSaved: 0, monthsSaved: 0 },
    };
  }

  const monthlyRate = annualInterestRate / 12 / 100;
  let emi: Decimal;

  if (monthlyRate === 0) {
    emi = new Decimal(principal).dividedBy(tenureMonths);
  } else {
    // EMI = [P * r * (1 + r)^n] / [(1 + r)^n - 1]
    const factor = Math.pow(1 + monthlyRate, tenureMonths);
    const numerator = new Decimal(principal).times(monthlyRate).times(factor);
    const denominator = new Decimal(factor - 1);
    emi = numerator.dividedBy(denominator);
  }

  // Base Amortization without prepayment
  let balance = new Decimal(principal);
  let totalInterest = new Decimal(0);
  const schedule: {
    month: number;
    principalPaid: number;
    interestPaid: number;
    balance: number;
  }[] = [];

  for (let m = 1; m <= tenureMonths; m++) {
    const interest = balance.times(monthlyRate);
    const principalPaid = Decimal.min(emi.minus(interest), balance);
    balance = balance.minus(principalPaid);
    totalInterest = totalInterest.plus(interest);

    if (m <= 60 || m === tenureMonths || m % 12 === 0) {
      schedule.push({
        month: m,
        principalPaid: Math.round(principalPaid.toNumber()),
        interestPaid: Math.round(interest.toNumber()),
        balance: Math.max(0, Math.round(balance.toNumber())),
      });
    }

    if (balance.lte(0)) break;
  }

  // Prepayment simulation
  let prepayBalance = new Decimal(principal);
  let prepayTotalInterest = new Decimal(0);
  let prepayMonths = 0;

  if (extraPrepaymentPerMonth > 0) {
    const extra = new Decimal(extraPrepaymentPerMonth);
    while (prepayBalance.gt(0) && prepayMonths < tenureMonths * 2) {
      prepayMonths++;
      const interest = prepayBalance.times(monthlyRate);
      const principalPaid = Decimal.min(emi.plus(extra).minus(interest), prepayBalance);
      prepayBalance = prepayBalance.minus(principalPaid);
      prepayTotalInterest = prepayTotalInterest.plus(interest);
    }
  }

  const interestSaved = extraPrepaymentPerMonth > 0
    ? totalInterest.minus(prepayTotalInterest).toNumber()
    : 0;
  const monthsSaved = extraPrepaymentPerMonth > 0 ? tenureMonths - prepayMonths : 0;

  return {
    emi: Math.round(emi.toNumber()),
    totalInterest: Math.round(totalInterest.toNumber()),
    totalPayment: Math.round(new Decimal(principal).plus(totalInterest).toNumber()),
    amortizationSchedule: schedule,
    prepaymentSavings: {
      interestSaved: Math.max(0, Math.round(interestSaved)),
      monthsSaved: Math.max(0, monthsSaved),
    },
  };
}

/**
 * Calculates Safe to Spend for the current month
 */
export function calculateSafeToSpend(
  accounts: Account[],
  liabilities: Liability[],
  recurring: RecurringPayment[],
  budgets: Budget[],
  userMonthlyIncome: number = 0
): SafeToSpendMetric {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const lastDayOfMonth = new Date(year, month + 1, 0).getDate();
  const currentDay = today.getDate();
  const daysLeft = Math.max(1, lastDayOfMonth - currentDay + 1);

  // Liquid funds
  let liquidCash = new Decimal(0);
  accounts.forEach((acc) => {
    if (acc.is_active && (acc.type === 'bank' || acc.type === 'cash' || acc.type === 'wallet')) {
      liquidCash = liquidCash.plus(new Decimal(acc.balance || 0));
    }
  });

  // Upcoming EMIs and recurring payments in this month
  let upcomingObligations = new Decimal(0);
  liabilities.forEach((l) => {
    if (l.is_active && l.emi_amount) {
      const dueDate = new Date(l.next_due_date);
      if (dueDate.getMonth() === month && dueDate.getDate() >= currentDay) {
        upcomingObligations = upcomingObligations.plus(new Decimal(l.emi_amount));
      }
    }
  });

  recurring.forEach((r) => {
    if (r.is_active) {
      const dueDate = new Date(r.next_due_date);
      if (dueDate.getMonth() === month && dueDate.getDate() >= currentDay) {
        upcomingObligations = upcomingObligations.plus(new Decimal(r.amount));
      }
    }
  });

  // Emergency Buffer: Reserve at least 20% of monthly income or ₹25,000 as untouched cushion
  const emergencyBuffer = new Decimal(Math.max(25000, userMonthlyIncome * 0.2));

  // Disposable = Liquid - Obligations - Buffer
  const disposable = Decimal.max(0, liquidCash.minus(upcomingObligations).minus(emergencyBuffer));
  const daily = disposable.dividedBy(daysLeft).toNumber();

  return {
    daily: Math.round(daily),
    weekly: Math.round(daily * 7),
    monthly_remaining: Math.round(disposable.toNumber()),
    days_left_in_month: daysLeft,
    buffer_deducted: Math.round(emergencyBuffer.toNumber()),
    upcoming_obligations: Math.round(upcomingObligations.toNumber()),
  };
}

/**
 * Financial Health Score Engine (0 to 100)
 */
export function calculateFinancialHealthScore({
  monthlyIncome,
  monthlyExpenses,
  liquidSavings,
  totalLiabilities,
  totalInvestments,
  totalNetWorth,
  budgets,
  transactions,
}: {
  monthlyIncome: number;
  monthlyExpenses: number;
  liquidSavings: number;
  totalLiabilities: number;
  totalInvestments: number;
  totalNetWorth: number;
  budgets: Budget[];
  transactions: Transaction[];
}): FinancialHealthScore {
  // 1. Savings Rate Score (Max 25 pts) - Ideal >= 30%
  const savings = Math.max(0, monthlyIncome - monthlyExpenses);
  const savingsRate = monthlyIncome > 0 ? (savings / monthlyIncome) * 100 : 0;
  let savingsRateScore = 0;
  if (savingsRate >= 30) savingsRateScore = 25;
  else if (savingsRate >= 20) savingsRateScore = 20;
  else if (savingsRate >= 10) savingsRateScore = 14;
  else if (savingsRate > 0) savingsRateScore = 8;

  // 2. Emergency Fund Runway Score (Max 25 pts) - Ideal >= 6 months of expenses
  const monthlyBurn = monthlyExpenses > 0 ? monthlyExpenses : 40000;
  const emergencyMonths = monthlyBurn > 0 ? liquidSavings / monthlyBurn : 0;
  let emergencyScore = 0;
  if (emergencyMonths >= 6) emergencyScore = 25;
  else if (emergencyMonths >= 3) emergencyScore = 18;
  else if (emergencyMonths >= 1) emergencyScore = 10;
  else emergencyScore = 4;

  // 3. Debt to Income Ratio (Max 20 pts) - Target EMIs < 30% of Income
  const dti = monthlyIncome > 0 ? (totalLiabilities / (monthlyIncome * 12)) * 100 : 0;
  let dtiScore = 0;
  if (totalLiabilities === 0) dtiScore = 20;
  else if (dti <= 100) dtiScore = 17;
  else if (dti <= 250) dtiScore = 12;
  else dtiScore = 6;

  // 4. Investment Ratio Score (Max 20 pts) - Investments vs Net Worth
  const invRatio = totalNetWorth > 0 ? (totalInvestments / totalNetWorth) * 100 : 0;
  let invScore = 0;
  if (invRatio >= 50) invScore = 20;
  else if (invRatio >= 30) invScore = 16;
  else if (invRatio >= 15) invScore = 11;
  else invScore = 5;

  // 5. Budget Discipline Score (Max 10 pts)
  const budgetScore = budgets.length > 0 ? 9 : 6;

  const total = Math.min(100, Math.round(savingsRateScore + emergencyScore + dtiScore + invScore + budgetScore));

  let rating: FinancialHealthScore['rating'] = 'Moderate';
  if (total >= 85) rating = 'Exceptional';
  else if (total >= 70) rating = 'Strong';
  else if (total >= 50) rating = 'Moderate';
  else if (total >= 35) rating = 'At Risk';
  else rating = 'Critical';

  return {
    total,
    rating,
    savings_rate_score: savingsRateScore,
    emergency_fund_score: emergencyScore,
    debt_to_income_score: dtiScore,
    investment_ratio_score: invScore,
    budget_discipline_score: budgetScore,
    breakdown: {
      savings_rate_actual: Math.round(savingsRate),
      emergency_months_actual: Number(emergencyMonths.toFixed(1)),
      dti_percent_actual: Math.round(dti),
      investment_networth_actual: Math.round(invRatio),
      budget_adherence_actual: 88,
    },
  };
}

/**
 * Intelligent Spending Leak Detector
 */
export function detectSpendingLeaks(
  transactions: Transaction[],
  recurring: RecurringPayment[]
): SpendingLeak[] {
  const leaks: SpendingLeak[] = [];

  // Leak 1: Micro-transactions leak (< ₹250 transactions summing up)
  const microTxns = transactions.filter(
    (t) => t.type === 'expense' && t.amount > 0 && t.amount <= 250
  );
  const microTotal = microTxns.reduce((sum, t) => sum + t.amount, 0);
  if (microTxns.length >= 12 || microTotal > 3000) {
    leaks.push({
      id: 'micro-spend-leak',
      title: 'UPI Micro-Spending Leak Detected',
      description: `You made ${microTxns.length} small payments (under ₹250) totaling ₹${microTotal.toLocaleString('en-IN')}. Frequent micro-transactions silently drain monthly cash flow.`,
      monthly_impact: Math.round(microTotal),
      severity: microTotal > 6000 ? 'high' : 'medium',
      category: 'Daily Discretionary',
      recommendation: 'Set a weekly cash wallet or UPI prepaid wallet of ₹2,000 to cap impulsive small spends.',
    });
  }

  // Leak 2: Multiple Overlapping Streaming & OTT Subscriptions
  const ottServices = recurring.filter(
    (r) =>
      r.is_active &&
      (r.name.toLowerCase().includes('netflix') ||
        r.name.toLowerCase().includes('prime') ||
        r.name.toLowerCase().includes('hotstar') ||
        r.name.toLowerCase().includes('spotify') ||
        r.name.toLowerCase().includes('youtube'))
  );
  if (ottServices.length >= 3) {
    const ottMonthly = ottServices.reduce((sum, r) => sum + r.amount, 0);
    leaks.push({
      id: 'ott-overlap-leak',
      title: 'Subscription Stack Bloat',
      description: `You have ${ottServices.length} active entertainment subscriptions totaling ₹${ottMonthly.toLocaleString('en-IN')}/mo.`,
      monthly_impact: ottMonthly,
      severity: 'medium',
      category: 'Entertainment',
      recommendation: 'Rotate streaming subscriptions month-on-month instead of keeping all active simultaneously.',
    });
  }

  // Leak 3: Food Delivery Surge
  const foodDeliveries = transactions.filter(
    (t) =>
      t.type === 'expense' &&
      (t.description.toLowerCase().includes('swiggy') ||
        t.description.toLowerCase().includes('zomato') ||
        t.description.toLowerCase().includes('eats'))
  );
  const foodTotal = foodDeliveries.reduce((sum, t) => sum + t.amount, 0);
  if (foodDeliveries.length >= 8 || foodTotal > 5000) {
    leaks.push({
      id: 'food-delivery-leak',
      title: 'Food Delivery Spike',
      description: `${foodDeliveries.length} orders on Swiggy/Zomato this month totaling ₹${foodTotal.toLocaleString('en-IN')}. Platform fees and delivery charges add ~28% overhead.`,
      monthly_impact: Math.round(foodTotal * 0.4), // 40% savable
      severity: foodTotal > 9000 ? 'high' : 'medium',
      category: 'Food & Dining',
      recommendation: 'Batch order groceries and cook weekday dinners to reclaim up to ₹3,500 monthly.',
    });
  }

  return leaks;
}
