'use client';

import React, { useState } from 'react';
import { GlassModal } from '@/components/ui/glass-modal';
import { GlassInput } from '@/components/ui/glass-input';
import { GlassButton } from '@/components/ui/glass-button';
import { useFinance } from '@/lib/context/FinanceContext';
import { PaymentMethod, CategoryType } from '@/types';

interface AddTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AddTransactionModal: React.FC<AddTransactionModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { accounts, categories, addTransaction } = useFinance();

  const [type, setType] = useState<CategoryType>('expense');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [accountId, setAccountId] = useState(accounts[0]?.id || '');
  const [categoryId, setCategoryId] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');
  const [notes, setNotes] = useState('');

  const filteredCategories = categories.filter((c) => c.type === type);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(amount);
    if (!parsedAmount || parsedAmount <= 0) return;
    if (!accountId) return;

    addTransaction({
      account_id: accountId,
      category_id: categoryId || filteredCategories[0]?.id,
      type,
      amount: parsedAmount,
      description: description || (type === 'income' ? 'Income' : 'Expense'),
      date,
      payment_method: paymentMethod,
      notes: notes || undefined,
    });

    // Reset & close
    setAmount('');
    setDescription('');
    setNotes('');
    onClose();
  };

  return (
    <GlassModal
      isOpen={isOpen}
      onClose={onClose}
      title="Add Transaction"
      subtitle="Record income, expense or account transfers"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Type Selector Tabs */}
        <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-white/5">
          <button
            type="button"
            onClick={() => setType('expense')}
            className={`py-2 text-xs font-semibold rounded-lg transition-all ${
              type === 'expense'
                ? 'bg-rose-500 text-white shadow-md'
                : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Expense
          </button>
          <button
            type="button"
            onClick={() => setType('income')}
            className={`py-2 text-xs font-semibold rounded-lg transition-all ${
              type === 'income'
                ? 'bg-emerald-500 text-white shadow-md'
                : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Income
          </button>
        </div>

        {/* Amount Input */}
        <GlassInput
          label="Amount (₹ INR)"
          type="number"
          step="any"
          required
          placeholder="e.g. 1500"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />

        {/* Description */}
        <GlassInput
          label="Description / Merchant"
          type="text"
          required
          placeholder="e.g. Swiggy, Blinkit, Salary, Fuel..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        {/* Account and Category */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Account
            </label>
            <select
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
              className="glass-input w-full text-xs"
            >
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id} className="dark:bg-slate-900">
                  {acc.name} (₹{acc.balance.toLocaleString('en-IN')})
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Category
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="glass-input w-full text-xs"
            >
              {filteredCategories.map((cat) => (
                <option key={cat.id} value={cat.id} className="dark:bg-slate-900">
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Date and Payment Method */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <GlassInput
            label="Date"
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Payment Method
            </label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
              className="glass-input w-full text-xs"
            >
              <option value="upi" className="dark:bg-slate-900">UPI / QR (GPay, PhonePe)</option>
              <option value="credit_card" className="dark:bg-slate-900">Credit Card</option>
              <option value="debit_card" className="dark:bg-slate-900">Debit Card</option>
              <option value="bank_transfer" className="dark:bg-slate-900">Netbanking / IMPS / NEFT</option>
              <option value="cash" className="dark:bg-slate-900">Cash</option>
              <option value="other" className="dark:bg-slate-900">Other</option>
            </select>
          </div>
        </div>

        {/* Optional Notes */}
        <GlassInput
          label="Notes (Optional)"
          type="text"
          placeholder="Add tags or context..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />

        {/* Submit Button */}
        <div className="pt-2 flex justify-end gap-2">
          <GlassButton type="button" variant="ghost" onClick={onClose}>
            Cancel
          </GlassButton>
          <GlassButton type="submit" variant="primary">
            Save Transaction
          </GlassButton>
        </div>
      </form>
    </GlassModal>
  );
};
