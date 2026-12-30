'use client';

import React, { useState, useMemo } from 'react';
import {
  Search,
  Filter,
  Download,
  Upload,
  Plus,
  Trash2,
  Receipt,
  FileSpreadsheet,
  ArrowUpDown,
  Check,
} from 'lucide-react';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { GlassCard } from '@/components/ui/glass-card';
import { GlassButton } from '@/components/ui/glass-button';
import { GlassInput } from '@/components/ui/glass-input';
import { useFinance } from '@/lib/context/FinanceContext';
import { formatINR, formatDateIN } from '@/lib/utils/formatters';
import { exportTransactionsToCSV } from '@/lib/utils/csv-parser';
import { CSVImportModal } from '@/components/modals/csv-import-modal';
import { AddTransactionModal } from '@/components/modals/add-transaction-modal';

export default function TransactionsPage() {
  const { transactions, accounts, categories, deleteTransaction } = useFinance();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedAccount, setSelectedAccount] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'date_desc' | 'date_asc' | 'amount_desc' | 'amount_asc'>('date_desc');

  const [isCSVImportOpen, setIsCSVImportOpen] = useState(false);
  const [isAddTxOpen, setIsAddTxOpen] = useState(false);

  // Filtered and sorted transactions
  const filteredTransactions = useMemo(() => {
    return transactions
      .filter((tx) => {
        if (selectedType !== 'all' && tx.type !== selectedType) return false;
        if (selectedAccount !== 'all' && tx.account_id !== selectedAccount) return false;
        if (selectedCategory !== 'all' && tx.category_id !== selectedCategory) return false;
        if (searchTerm) {
          const term = searchTerm.toLowerCase();
          const descMatch = tx.description.toLowerCase().includes(term);
          const noteMatch = tx.notes?.toLowerCase().includes(term);
          const refMatch = tx.reference_number?.toLowerCase().includes(term);
          if (!descMatch && !noteMatch && !refMatch) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'date_desc') return new Date(b.date).getTime() - new Date(a.date).getTime();
        if (sortBy === 'date_asc') return new Date(a.date).getTime() - new Date(b.date).getTime();
        if (sortBy === 'amount_desc') return b.amount - a.amount;
        if (sortBy === 'amount_asc') return a.amount - b.amount;
        return 0;
      });
  }, [transactions, selectedType, selectedAccount, selectedCategory, searchTerm, sortBy]);

  // Aggregate totals
  const totalIncome = filteredTransactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = filteredTransactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const handleExportCSV = () => {
    const csvData = exportTransactionsToCSV(filteredTransactions);
    const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `aurelia_transactions_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getAccountName = (accId: string) => {
    return accounts.find((a) => a.id === accId)?.name || 'Account';
  };

  const getCategoryName = (catId?: string) => {
    return categories.find((c) => c.id === catId)?.name || 'Uncategorized';
  };

  return (
    <DashboardShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Transactions Ledger
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
              Complete audited history of Indian bank, UPI, card and cash records.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <GlassButton
              variant="secondary"
              size="sm"
              onClick={handleExportCSV}
              icon={<Download className="w-3.5 h-3.5" />}
            >
              Export CSV
            </GlassButton>
            <GlassButton
              variant="secondary"
              size="sm"
              onClick={() => setIsCSVImportOpen(true)}
              icon={<Upload className="w-3.5 h-3.5 text-indigo-500" />}
            >
              Import CSV
            </GlassButton>
            <GlassButton
              variant="primary"
              size="sm"
              onClick={() => setIsAddTxOpen(true)}
              icon={<Plus className="w-3.5 h-3.5" />}
            >
              Add Entry
            </GlassButton>
          </div>
        </div>

        {/* Filter Summary Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-4 rounded-2xl bg-slate-100/60 dark:bg-white/5 border border-slate-200 dark:border-white/5">
            <span className="text-xs text-slate-600 dark:text-slate-300">Total Filtered Inflow</span>
            <div className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
              +{formatINR(totalIncome)}
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-slate-100/60 dark:bg-white/5 border border-slate-200 dark:border-white/5">
            <span className="text-xs text-slate-600 dark:text-slate-300">Total Filtered Outflow</span>
            <div className="text-xl font-bold text-rose-600 dark:text-rose-400 mt-0.5">
              -{formatINR(totalExpense)}
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-slate-100/60 dark:bg-white/5 border border-slate-200 dark:border-white/5">
            <span className="text-xs text-slate-600 dark:text-slate-300">Net Flow</span>
            <div className={`text-xl font-bold mt-0.5 ${totalIncome >= totalExpense ? 'text-indigo-600 dark:text-indigo-400' : 'text-rose-500'}`}>
              {formatINR(totalIncome - totalExpense)}
            </div>
          </div>
        </div>

        {/* Filter Controls Bar */}
        <GlassCard className="!p-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {/* Search */}
            <div className="relative sm:col-span-2">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-600" />
              <input
                type="text"
                placeholder="Search description, reference, notes..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="glass-input w-full pl-9 text-xs"
              />
            </div>

            {/* Type */}
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="glass-input text-xs"
            >
              <option value="all" className="dark:bg-slate-900">All Transaction Types</option>
              <option value="expense" className="dark:bg-slate-900">Expense Only</option>
              <option value="income" className="dark:bg-slate-900">Income Only</option>
            </select>

            {/* Account */}
            <select
              value={selectedAccount}
              onChange={(e) => setSelectedAccount(e.target.value)}
              className="glass-input text-xs"
            >
              <option value="all" className="dark:bg-slate-900">All Accounts</option>
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id} className="dark:bg-slate-900">
                  {acc.name}
                </option>
              ))}
            </select>

            {/* Sort */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="glass-input text-xs"
            >
              <option value="date_desc" className="dark:bg-slate-900">Date: Newest First</option>
              <option value="date_asc" className="dark:bg-slate-900">Date: Oldest First</option>
              <option value="amount_desc" className="dark:bg-slate-900">Amount: Highest First</option>
              <option value="amount_asc" className="dark:bg-slate-900">Amount: Lowest First</option>
            </select>
          </div>
        </GlassCard>

        {/* Ledger Table */}
        <GlassCard className="!p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 dark:bg-slate-900/70 text-slate-600 uppercase text-[10px] tracking-wider border-b border-slate-200 dark:border-white/5">
                <tr>
                  <th className="p-3.5 pl-5">Date</th>
                  <th className="p-3.5">Narration / Entity</th>
                  <th className="p-3.5">Account & Mode</th>
                  <th className="p-3.5">Category</th>
                  <th className="p-3.5 text-right">Amount (₹)</th>
                  <th className="p-3.5 pr-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-white/5">
                {filteredTransactions.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-12 text-slate-600">
                      No transactions match the selected filters.
                    </td>
                  </tr>
                ) : (
                  filteredTransactions.map((tx) => (
                    <tr
                      key={tx.id}
                      className="hover:bg-zinc-50/50 dark:hover:bg-white/[0.02] transition-colors group"
                    >
                      <td className="p-3.5 pl-5 text-slate-600 whitespace-nowrap">
                        {formatDateIN(tx.date)}
                      </td>
                      <td className="p-3.5">
                        <div className="font-semibold text-slate-900 dark:text-zinc-100 max-w-xs truncate">
                          {tx.description}
                        </div>
                        {tx.notes && (
                          <div className="text-[11px] text-slate-600 truncate max-w-xs mt-0.5">
                            {tx.notes}
                          </div>
                        )}
                      </td>
                      <td className="p-3.5 whitespace-nowrap">
                        <div className="text-slate-800 dark:text-slate-200 font-medium">
                          {getAccountName(tx.account_id)}
                        </div>
                        <span className="text-[10px] uppercase font-bold text-slate-600">
                          {tx.payment_method}
                        </span>
                      </td>
                      <td className="p-3.5 whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 dark:bg-white/5 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-white/10">
                          {getCategoryName(tx.category_id)}
                        </span>
                      </td>
                      <td className="p-3.5 text-right whitespace-nowrap">
                        <span
                          className={`font-bold ${
                            tx.type === 'income'
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-slate-900 dark:text-white'
                          }`}
                        >
                          {tx.type === 'income' ? '+' : '-'}{formatINR(tx.amount)}
                        </span>
                      </td>
                      <td className="p-3.5 pr-5 text-right whitespace-nowrap">
                        <button
                          onClick={() => deleteTransaction(tx.id)}
                          title="Delete entry"
                          className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-slate-600 hover:text-red-500 hover:bg-red-500/10 transition-all"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </GlassCard>
      </div>

      <CSVImportModal
        isOpen={isCSVImportOpen}
        onClose={() => setIsCSVImportOpen(false)}
      />

      <AddTransactionModal
        isOpen={isAddTxOpen}
        onClose={() => setIsAddTxOpen(false)}
      />
    </DashboardShell>
  );
}
