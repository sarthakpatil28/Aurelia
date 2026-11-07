/**
 * Formats a number to Indian Rupee (INR) representation with appropriate comma placement (Lakhs & Crores).
 */
export function formatINR(amount: number | undefined | null, showDecimals: boolean = false): string {
  if (amount === undefined || amount === null || isNaN(amount)) {
    return '₹0';
  }

  const isNegative = amount < 0;
  const absAmount = Math.abs(amount);

  const formatted = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(absAmount);

  return isNegative ? `-${formatted}` : formatted;
}

/**
 * Compact Indian notation (e.g. ₹1.25 Cr, ₹45.2 L, ₹8.5 K)
 */
export function formatCompactINR(amount: number | undefined | null): string {
  if (amount === undefined || amount === null || isNaN(amount)) {
    return '₹0';
  }

  const isNegative = amount < 0;
  const abs = Math.abs(amount);
  let result = '';

  if (abs >= 10000000) {
    // 1 Crore = 10,000,000
    result = `₹${(abs / 10000000).toFixed(2)} Cr`;
  } else if (abs >= 100000) {
    // 1 Lakh = 100,000
    result = `₹${(abs / 100000).toFixed(2)} L`;
  } else if (abs >= 1000) {
    // 1 Thousand = 1,000
    result = `₹${(abs / 1000).toFixed(1)} K`;
  } else {
    result = `₹${abs.toFixed(0)}`;
  }

  return isNegative ? `-${result}` : result;
}

/**
 * Returns Indian Financial Year boundaries (April 1 to March 31).
 * Example: Date in Nov 2026 -> FY 2026-27
 */
export function getFinancialYear(date: Date = new Date(), startMonthIndex: number = 3) {
  const currentMonth = date.getMonth(); // 0-indexed (April is 3)
  const currentYear = date.getFullYear();

  let startYear = currentYear;
  if (currentMonth < startMonthIndex) {
    startYear = currentYear - 1;
  }
  const endYear = startYear + 1;

  const fyStart = new Date(startYear, startMonthIndex, 1);
  const fyEnd = new Date(endYear, startMonthIndex, 0, 23, 59, 59, 999);

  return {
    fyString: `FY ${startYear}-${String(endYear).slice(-2)}`,
    startDate: fyStart,
    endDate: fyEnd,
    startYear,
    endYear,
  };
}

/**
 * Formats date into readable Indian English (e.g., "15 Nov 2026")
 */
export function formatDateIN(dateStr: string | Date | undefined): string {
  if (!dateStr) return '';
  const date = typeof dateStr === 'string' ? new Date(dateStr) : dateStr;
  if (isNaN(date.getTime())) return String(dateStr);

  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

/**
 * Formats percentages with clean signed indicators (+14.2%, -3.1%)
 */
export function formatPercentage(value: number | undefined | null): string {
  if (value === undefined || value === null || isNaN(value)) {
    return '0.0%';
  }
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(1)}%`;
}
