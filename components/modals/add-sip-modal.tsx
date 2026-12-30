'use client';

import React, { useState } from 'react';
import { GlassModal } from '@/components/ui/glass-modal';
import { GlassInput } from '@/components/ui/glass-input';
import { GlassButton } from '@/components/ui/glass-button';
import { useFinance } from '@/lib/context/FinanceContext';

interface AddSIPModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AddSIPModal: React.FC<AddSIPModalProps> = ({ isOpen, onClose }) => {
  const { accounts, addSIP } = useFinance();
  const [fundName, setFundName] = useState('');
  const [amount, setAmount] = useState('');
  const [dayOfMonth, setDayOfMonth] = useState('5');
  const [stepUp, setStepUp] = useState('10');
  const [accountId, setAccountId] = useState(accounts[0]?.id || '');
  const [frequency, setFrequency] = useState<'monthly' | 'weekly' | 'quarterly'>('monthly');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(amount);
    if (!fundName || !parsedAmount || parsedAmount <= 0) return;

    addSIP({
      fund_name: fundName,
      amount: parsedAmount,
      frequency,
      day_of_month: parseInt(dayOfMonth) || 5,
      start_date: new Date().toISOString().split('T')[0],
      step_up_percent: parseFloat(stepUp) || 0,
      status: 'active',
      account_id: accountId || undefined,
    });

    setFundName('');
    setAmount('');
    onClose();
  };

  return (
    <GlassModal
      isOpen={isOpen}
      onClose={onClose}
      title="Create Systematic Investment Plan (SIP)"
      subtitle="Automate wealth creation with disciplined monthly investing"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <GlassInput
          label="Mutual Fund Name"
          required
          placeholder="e.g. Parag Parikh Flexi Cap Direct Growth, Nifty 50..."
          value={fundName}
          onChange={(e) => setFundName(e.target.value)}
        />

        <div className="grid grid-cols-2 gap-3">
          <GlassInput
            label="Monthly SIP Amount (₹)"
            type="number"
            required
            placeholder="e.g. 15000"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />

          <GlassInput
            label="Debit Day (1 to 28)"
            type="number"
            min={1}
            max={28}
            required
            value={dayOfMonth}
            onChange={(e) => setDayOfMonth(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <GlassInput
            label="Annual Step-Up (%)"
            type="number"
            placeholder="e.g. 10 (Increases 10% every year)"
            value={stepUp}
            onChange={(e) => setStepUp(e.target.value)}
          />

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Debiting Account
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
            Activate SIP
          </GlassButton>
        </div>
      </form>
    </GlassModal>
  );
};
