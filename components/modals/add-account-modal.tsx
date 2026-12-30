'use client';

import React, { useState } from 'react';
import { GlassModal } from '@/components/ui/glass-modal';
import { GlassInput } from '@/components/ui/glass-input';
import { GlassButton } from '@/components/ui/glass-button';
import { useFinance } from '@/lib/context/FinanceContext';
import { AccountType } from '@/types';

interface AddAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AddAccountModal: React.FC<AddAccountModalProps> = ({ isOpen, onClose }) => {
  const { addAccount } = useFinance();
  const [name, setName] = useState('');
  const [type, setType] = useState<AccountType>('bank');
  const [balance, setBalance] = useState('');
  const [creditLimit, setCreditLimit] = useState('');
  const [bankName, setBankName] = useState('');
  const [last4, setLast4] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;

    addAccount({
      name,
      type,
      balance: parseFloat(balance) || 0,
      credit_limit: type === 'credit_card' ? parseFloat(creditLimit) || 0 : undefined,
      bank_name: bankName || undefined,
      account_number_last4: last4 || undefined,
      currency: 'INR',
      is_active: true,
      include_in_net_worth: true,
      color: type === 'credit_card' ? '#475569' : '#3b82f6',
    });

    setName('');
    setBalance('');
    setCreditLimit('');
    setBankName('');
    setLast4('');
    onClose();
  };

  return (
    <GlassModal
      isOpen={isOpen}
      onClose={onClose}
      title="Add Account"
      subtitle="Connect a bank, credit card, demat, or wallet"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <GlassInput
          label="Account Name"
          required
          placeholder="e.g. HDFC Salary, ICICI Coral..."
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Account Type
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as AccountType)}
              className="glass-input w-full text-xs"
            >
              <option value="bank" className="dark:bg-slate-900">Savings / Current Bank</option>
              <option value="credit_card" className="dark:bg-slate-900">Credit Card</option>
              <option value="investment" className="dark:bg-slate-900">Demat / Trading Account</option>
              <option value="wallet" className="dark:bg-slate-900">Cash / Digital Wallet</option>
            </select>
          </div>

          <GlassInput
            label="Institution / Bank"
            placeholder="e.g. HDFC, Zerodha, SBI..."
            value={bankName}
            onChange={(e) => setBankName(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <GlassInput
            label={type === 'credit_card' ? 'Current Outstanding (₹)' : 'Current Balance (₹)'}
            type="number"
            step="any"
            required
            placeholder="e.g. 50000"
            value={balance}
            onChange={(e) => setBalance(e.target.value)}
          />

          {type === 'credit_card' ? (
            <GlassInput
              label="Total Credit Limit (₹)"
              type="number"
              placeholder="e.g. 300000"
              value={creditLimit}
              onChange={(e) => setCreditLimit(e.target.value)}
            />
          ) : (
            <GlassInput
              label="Last 4 Digits"
              maxLength={4}
              placeholder="e.g. 4192"
              value={last4}
              onChange={(e) => setLast4(e.target.value)}
            />
          )}
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <GlassButton type="button" variant="ghost" onClick={onClose}>
            Cancel
          </GlassButton>
          <GlassButton type="submit" variant="primary">
            Save Account
          </GlassButton>
        </div>
      </form>
    </GlassModal>
  );
};
