'use client';

import React, { useState } from 'react';
import { GlassModal } from '@/components/ui/glass-modal';
import { GlassInput } from '@/components/ui/glass-input';
import { GlassButton } from '@/components/ui/glass-button';
import { useFinance } from '@/lib/context/FinanceContext';

interface AddBudgetModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AddBudgetModal: React.FC<AddBudgetModalProps> = ({ isOpen, onClose }) => {
  const { categories, addBudget } = useFinance();
  const expenseCategories = categories.filter((c) => c.type === 'expense');

  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState(expenseCategories[0]?.id || '');
  const [amount, setAmount] = useState('');
  const [alertThreshold, setAlertThreshold] = useState('80');
  const [rollover, setRollover] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(amount);
    if (!parsedAmount || parsedAmount <= 0) return;

    addBudget({
      category_id: categoryId,
      name: name || expenseCategories.find((c) => c.id === categoryId)?.name || 'Budget',
      amount: parsedAmount,
      period: 'monthly',
      start_date: new Date().toISOString().split('T')[0],
      rollover,
      alert_threshold: parseInt(alertThreshold) || 80,
      is_active: true,
    });

    setName('');
    setAmount('');
    onClose();
  };

  return (
    <GlassModal
      isOpen={isOpen}
      onClose={onClose}
      title="Create Category Budget"
      subtitle="Keep spending disciplined with automated alerts"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <GlassInput
          label="Budget Label"
          placeholder="e.g. Monthly Dining Cap, Fuel Allowance..."
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
            Category
          </label>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="glass-input w-full text-xs"
          >
            {expenseCategories.map((c) => (
              <option key={c.id} value={c.id} className="dark:bg-slate-900">
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <GlassInput
            label="Monthly Limit (₹)"
            type="number"
            required
            placeholder="e.g. 20000"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />

          <GlassInput
            label="Alert Threshold (%)"
            type="number"
            min={50}
            max={100}
            value={alertThreshold}
            onChange={(e) => setAlertThreshold(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-2 pt-1">
          <input
            type="checkbox"
            id="budget-rollover"
            checked={rollover}
            onChange={(e) => setRollover(e.target.checked)}
            className="rounded border-zinc-300 text-indigo-600 focus:ring-indigo-500"
          />
          <label htmlFor="budget-rollover" className="text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
            Rollover unspent balance to next month
          </label>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <GlassButton type="button" variant="ghost" onClick={onClose}>
            Cancel
          </GlassButton>
          <GlassButton type="submit" variant="primary">
            Set Budget
          </GlassButton>
        </div>
      </form>
    </GlassModal>
  );
};
