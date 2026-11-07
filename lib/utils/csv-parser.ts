import { Transaction, PaymentMethod } from '@/types';

export interface ParsedCSVRow {
  date: string;
  description: string;
  amount: number;
  type: 'income' | 'expense';
  payment_method: PaymentMethod;
  reference_number?: string;
  category_id?: string;
}

/**
 * Parses a CSV string from popular Indian bank exports (HDFC, ICICI, SBI, Axis) or generic templates.
 */
export function parseBankStatementCSV(csvContent: string): ParsedCSVRow[] {
  const lines = csvContent.split(/\r?\n/).filter((line) => line.trim().length > 0);
  if (lines.length < 2) return [];

  // Find header row (usually contains Date, Description/Narration, Debit/Withdrawal, Credit/Deposit, Amount)
  let headerIndex = -1;
  let headers: string[] = [];

  for (let i = 0; i < Math.min(lines.length, 15); i++) {
    const rawLine = lines[i].toLowerCase();
    if (
      (rawLine.includes('date') || rawLine.includes('txn date')) &&
      (rawLine.includes('narration') || rawLine.includes('description') || rawLine.includes('particulars'))
    ) {
      headerIndex = i;
      headers = parseCSVLine(lines[i]).map((h) => h.trim().toLowerCase());
      break;
    }
  }

  // If no identifiable header found, assume standard format: Date, Description, Amount, Type
  if (headerIndex === -1) {
    headerIndex = 0;
    headers = parseCSVLine(lines[0]).map((h) => h.trim().toLowerCase());
  }

  const dateCol = headers.findIndex((h) => h.includes('date'));
  const descCol = headers.findIndex((h) => h.includes('narration') || h.includes('description') || h.includes('particulars') || h.includes('detail'));
  const debitCol = headers.findIndex((h) => h.includes('debit') || h.includes('withdrawal') || h.includes('dr'));
  const creditCol = headers.findIndex((h) => h.includes('credit') || h.includes('deposit') || h.includes('cr'));
  const amountCol = headers.findIndex((h) => h.includes('amount') || h.includes('txn amount'));
  const typeCol = headers.findIndex((h) => h.includes('type') || h.includes('cr/dr'));
  const refCol = headers.findIndex((h) => h.includes('ref') || h.includes('chq') || h.includes('cheque') || h.includes('utr'));

  const results: ParsedCSVRow[] = [];

  for (let i = headerIndex + 1; i < lines.length; i++) {
    const cols = parseCSVLine(lines[i]);
    if (cols.length < 2) continue;

    const rawDate = dateCol >= 0 ? cols[dateCol]?.trim() : '';
    const desc = descCol >= 0 ? cols[descCol]?.trim() : 'Transaction';
    const ref = refCol >= 0 ? cols[refCol]?.trim() : undefined;

    let amount = 0;
    let type: 'income' | 'expense' = 'expense';

    if (debitCol >= 0 && creditCol >= 0) {
      const debitVal = cleanAmount(cols[debitCol]);
      const creditVal = cleanAmount(cols[creditCol]);
      if (creditVal > 0) {
        amount = creditVal;
        type = 'income';
      } else if (debitVal > 0) {
        amount = debitVal;
        type = 'expense';
      }
    } else if (amountCol >= 0) {
      amount = cleanAmount(cols[amountCol]);
      if (typeCol >= 0) {
        const rawType = cols[typeCol]?.toLowerCase().trim();
        if (rawType.includes('cr') || rawType.includes('income') || rawType.includes('dep')) {
          type = 'income';
        } else {
          type = 'expense';
        }
      } else {
        // If amount is negative, expense; else credit
        if (cols[amountCol]?.includes('-')) {
          type = 'expense';
        }
      }
    }

    if (amount <= 0 || !rawDate) continue;

    const normalizedDate = normalizeDateString(rawDate);
    const paymentMethod: PaymentMethod = inferPaymentMethod(desc);

    results.push({
      date: normalizedDate,
      description: desc || 'Imported Transaction',
      amount,
      type,
      payment_method: paymentMethod,
      reference_number: ref,
    });
  }

  return results;
}

/**
 * Splits CSV row taking quotes and commas into account.
 */
function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"' || char === "'") {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
}

function cleanAmount(raw: string | undefined): number {
  if (!raw) return 0;
  // Remove currency signs, commas, whitespace, and negative signs
  const cleaned = raw.replace(/[₹$,\s]/g, '').replace(/[^\d.-]/g, '');
  const val = parseFloat(cleaned);
  return isNaN(val) ? 0 : Math.abs(val);
}

/**
 * Converts Indian dates (DD/MM/YYYY, DD-MM-YYYY, YYYY-MM-DD) into standard YYYY-MM-DD
 */
function normalizeDateString(dateStr: string): string {
  const clean = dateStr.trim();
  // Check for DD/MM/YYYY or DD-MM-YYYY
  const parts = clean.split(/[-/.]/);
  if (parts.length === 3) {
    if (parts[0].length === 4) {
      // YYYY-MM-DD
      return `${parts[0]}-${parts[1].padStart(2, '0')}-${parts[2].padStart(2, '0')}`;
    } else {
      // DD-MM-YYYY
      const day = parts[0].padStart(2, '0');
      const month = parts[1].padStart(2, '0');
      let year = parts[2];
      if (year.length === 2) year = `20${year}`;
      return `${year}-${month}-${day}`;
    }
  }

  const d = new Date(clean);
  if (!isNaN(d.getTime())) {
    return d.toISOString().split('T')[0];
  }

  return new Date().toISOString().split('T')[0];
}

function inferPaymentMethod(desc: string): PaymentMethod {
  const lower = desc.toLowerCase();
  if (lower.includes('upi') || lower.includes('@ok') || lower.includes('@icici') || lower.includes('gpay') || lower.includes('phonepe') || lower.includes('paytm')) {
    return 'upi';
  }
  if (lower.includes('atm') || lower.includes('cash') || lower.includes('csh')) {
    return 'cash';
  }
  if (lower.includes('pos') || lower.includes('debit') || lower.includes('dc/')) {
    return 'debit_card';
  }
  if (lower.includes('credit') || lower.includes('cc/') || lower.includes('card payment')) {
    return 'credit_card';
  }
  if (lower.includes('neft') || lower.includes('rtgs') || lower.includes('imps') || lower.includes('netbanking') || lower.includes('transfer')) {
    return 'bank_transfer';
  }
  return 'other';
}

/**
 * Generates downloadable CSV content from transactions
 */
export function exportTransactionsToCSV(transactions: Transaction[]): string {
  const headers = ['Date', 'Description', 'Type', 'Amount (INR)', 'Payment Method', 'Notes', 'Reference'];
  const rows = transactions.map((t) => [
    `"${t.date}"`,
    `"${t.description.replace(/"/g, '""')}"`,
    `"${t.type}"`,
    t.amount.toString(),
    `"${t.payment_method}"`,
    `"${(t.notes || '').replace(/"/g, '""')}"`,
    `"${t.reference_number || ''}"`,
  ]);

  return [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
}
