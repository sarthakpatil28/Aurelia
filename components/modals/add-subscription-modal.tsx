'use client';

import React, { useState } from 'react';
import { GlassModal } from '@/components/ui/glass-modal';
import { GlassInput } from '@/components/ui/glass-input';
import { GlassButton } from '@/components/ui/glass-button';
import { useFinance } from '@/lib/context/FinanceContext';

interface AddSubscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AddSubscriptionModal: React.FC<AddSubscriptionModalProps> = ({ isOpen, onClose }) => {
  const { accounts, addRecurring } = useFinance();
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [frequency, setFrequency] = useState<'monthly' | 'yearly'>('monthly');
  const [nextDueDate, setNextDueDate] = useState(
    new Date(Date.now() + 10 * 24 * 3600 * 1000).toISOString().split('T')[0]
  );
  const [accountId, setAccountId] = useState(accounts[0]?.id || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseFloat(amount);
    if (!name || isNaN(parsed) || parsed <= 0) return;

    addRecurring({
      name,
      amount: parsed,
      frequency,
      next_due_date: nextDueDate,
      account_id: accountId || undefined,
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
      title="Track Recurring Subscription"
      subtitle="Monitor renewals, trial periods, and prevent silent billing leaks"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <GlassInput
          label="Subscription / Service Name"
          required
          placeholder="e.g. Netflix 4K, Spotify, AWS, Gym, Broadband..."
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <div className="grid grid-cols-2 gap-3">
          <GlassInput
            label="Recurring Amount (₹)"
            type="number"
            required
            placeholder="e.g. 649"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Billing Frequency
            </label>
            <select
              value={frequency}
              onChange={(e) => setFrequency(e.target.value as 'monthly' | 'yearly')}
              className="glass-input w-full text-xs"
            >
              <option value="monthly" className="dark:bg-slate-900">Monthly</option>
              <option value="yearly" className="dark:bg-slate-900">Yearly / Annual</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <GlassInput
            label="Next Renewal Date"
            type="date"
            required
            value={nextDueDate}
            onChange={(e) => setNextDueDate(e.target.value)}
          />

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Payment Account / Card
            </label>
            <select
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
              className="glass-input w-full text-xs"
            >
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id} className="dark:bg-slate-900">
                  {acc.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <GlassButton type="button" variant="ghost" onClick={onClose}>
            Cancel
          </GlassButton>
          <GlassButton type="submit" variant="primary">
            Track Subscription
          </GlassButton>
        </div>
      </form>
    </GlassModal>
  );
};
