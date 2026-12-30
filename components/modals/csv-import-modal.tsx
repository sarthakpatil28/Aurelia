'use client';

import React, { useState } from 'react';
import { GlassModal } from '@/components/ui/glass-modal';
import { GlassButton } from '@/components/ui/glass-button';
import { useFinance } from '@/lib/context/FinanceContext';
import { parseBankStatementCSV, ParsedCSVRow } from '@/lib/utils/csv-parser';
import { formatINR } from '@/lib/utils/formatters';
import { Upload, FileText, CheckCircle2, AlertCircle } from 'lucide-react';

interface CSVImportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CSVImportModal: React.FC<CSVImportModalProps> = ({ isOpen, onClose }) => {
  const { accounts, importTransactions } = useFinance();
  const [selectedAccount, setSelectedAccount] = useState(accounts[0]?.id || '');
  const [parsedRows, setParsedRows] = useState<ParsedCSVRow[]>([]);
  const [fileName, setFileName] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrorMsg('');
    setFileName(file.name);

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (!content) {
        setErrorMsg('Uploaded file is empty.');
        return;
      }
      try {
        const rows = parseBankStatementCSV(content);
        if (rows.length === 0) {
          setErrorMsg(
            'Could not parse transactions from this CSV. Please check that it contains Date, Narration/Description, and Amount or Debit/Credit columns.'
          );
        } else {
          setParsedRows(rows);
        }
      } catch (err) {
        setErrorMsg('Error parsing CSV file format.');
      }
    };
    reader.readAsText(file);
  };

  const handleConfirmImport = () => {
    if (parsedRows.length === 0 || !selectedAccount) return;
    importTransactions(parsedRows, selectedAccount);
    setIsSuccess(true);
    setTimeout(() => {
      setIsSuccess(false);
      setParsedRows([]);
      setFileName('');
      onClose();
    }, 1500);
  };

  const loadSampleCSV = () => {
    const sample = `Date,Narration,Withdrawal Amt,Deposit Amt
02/11/2026,UPI-Swiggy Bangalore-281920,680.00,0.00
03/11/2026,UPI-Blinkit Quick Comm-10291,1240.00,0.00
04/11/2026,NEFT-Client Project Advance-INV44,0.00,35000.00
05/11/2026,POS-Shell India Fuel Station,2500.00,0.00
06/11/2026,ACH-Cultfit Healthcare Pass,1499.00,0.00`;

    const rows = parseBankStatementCSV(sample);
    setFileName('sample_indian_bank_statement.csv');
    setParsedRows(rows);
  };

  return (
    <GlassModal
      isOpen={isOpen}
      onClose={onClose}
      title="Import Bank Statement CSV"
      subtitle="Works with HDFC, ICICI, SBI, Axis, and standard bank statement exports"
      maxWidth="max-w-2xl"
    >
      {isSuccess ? (
        <div className="py-12 flex flex-col items-center justify-center text-center space-y-3">
          <CheckCircle2 className="w-12 h-12 text-emerald-500 animate-bounce" />
          <h4 className="text-lg font-semibold text-slate-900 dark:text-white">
            Transactions Imported Successfully!
          </h4>
          <p className="text-xs text-slate-600">
            {parsedRows.length} transactions have been added to your ledger.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Target Account Selector */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Select Destination Account
            </label>
            <select
              value={selectedAccount}
              onChange={(e) => setSelectedAccount(e.target.value)}
              className="glass-input w-full text-xs"
            >
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id} className="dark:bg-slate-900">
                  {acc.name} ({acc.bank_name || 'Account'})
                </option>
              ))}
            </select>
          </div>

          {/* Upload Area */}
          <div className="border-2 border-dashed border-slate-200 dark:border-white/10 rounded-2xl p-6 text-center hover:border-indigo-500/50 transition-colors">
            <input
              type="file"
              accept=".csv"
              id="csv-file-input"
              className="hidden"
              onChange={handleFileUpload}
            />
            <label
              htmlFor="csv-file-input"
              className="cursor-pointer flex flex-col items-center justify-center gap-2"
            >
              <div className="p-3 rounded-full bg-indigo-500/10 text-indigo-500">
                <Upload className="w-6 h-6" />
              </div>
              <span className="text-xs md:text-sm font-medium text-slate-800 dark:text-slate-100">
                Click to browse CSV bank statement
              </span>
              <span className="text-[11px] text-slate-600">
                Supports .csv files up to 10MB
              </span>
            </label>
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-600">Want to test without a file?</span>
            <button
              type="button"
              onClick={loadSampleCSV}
              className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline"
            >
              Load Sample Statement Data
            </button>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Parsed Preview Table */}
          {parsedRows.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Preview ({parsedRows.length} transactions found in {fileName})
                </span>
              </div>
              <div className="max-h-56 overflow-y-auto rounded-xl border border-slate-200 dark:border-white/10">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100/60 dark:bg-slate-900/60 text-slate-600 uppercase text-[10px]">
                    <tr>
                      <th className="p-2">Date</th>
                      <th className="p-2">Description</th>
                      <th className="p-2">Type</th>
                      <th className="p-2 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-white/5">
                    {parsedRows.map((row, idx) => (
                      <tr key={idx} className="hover:bg-white/5">
                        <td className="p-2 text-slate-600">{row.date}</td>
                        <td className="p-2 font-medium text-slate-900 dark:text-slate-100 truncate max-w-xs">
                          {row.description}
                        </td>
                        <td className="p-2">
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                              row.type === 'income'
                                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                                : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                            }`}
                          >
                            {row.type}
                          </span>
                        </td>
                        <td className="p-2 text-right font-medium text-slate-900 dark:text-white">
                          {formatINR(row.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex justify-end gap-2 pt-2">
            <GlassButton variant="ghost" onClick={onClose}>
              Cancel
            </GlassButton>
            <GlassButton
              variant="primary"
              disabled={parsedRows.length === 0}
              onClick={handleConfirmImport}
            >
              Import {parsedRows.length > 0 ? `${parsedRows.length} Entries` : ''}
            </GlassButton>
          </div>
        </div>
      )}
    </GlassModal>
  );
};
