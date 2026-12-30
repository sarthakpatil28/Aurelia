'use client';

import React, { useState } from 'react';
import { GlassModal } from '@/components/ui/glass-modal';
import { GlassInput } from '@/components/ui/glass-input';
import { GlassButton } from '@/components/ui/glass-button';
import { useFinance } from '@/lib/context/FinanceContext';
import { LiabilityType } from '@/types';
import { calculateLoanEMI } from '@/lib/utils/financial-math';

interface AddLiabilityModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AddLiabilityModal: React.FC<AddLiabilityModalProps> = ({ isOpen, onClose }) => {
  const { addLiability } = useFinance();
  const [name, setName] = useState('');
  const [type, setType] = useState<LiabilityType>('home_loan');
  const [principal, setPrincipal] = useState('');
  const [outstanding, setOutstanding] = useState('');
  const [interestRate, setInterestRate] = useState('8.5');
  const [tenureMonths, setTenureMonths] = useState('240');
  const [lender, setLender] = useState('');
  const [last4, setLast4] = useState('');

  const computedEMI = () => {
    const p = parseFloat(principal) || 0;
    const r = parseFloat(interestRate) || 0;
    const n = parseInt(tenureMonths) || 0;
    return calculateLoanEMI({ principal: p, annualInterestRate: r, tenureMonths: n }).emi;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const p = parseFloat(principal);
    const r = parseFloat(interestRate);
    const n = parseInt(tenureMonths);
    if (!name || isNaN(p) || p <= 0) return;

    const out = parseFloat(outstanding) || p;
    const emi = computedEMI();

    addLiability({
      name,
      type,
      principal_amount: p,
      outstanding_amount: out,
      interest_rate: r,
      emi_amount: emi,
      tenure_months: n,
      remaining_months: n,
      start_date: new Date().toISOString().split('T')[0],
      next_due_date: new Date(Date.now() + 15 * 24 * 3600 * 1000).toISOString().split('T')[0],
      lender: lender || undefined,
      account_number_last4: last4 || undefined,
      is_active: true,
    });

    setName('');
    setPrincipal('');
    setOutstanding('');
    setLender('');
    onClose();
  };

  return (
    <GlassModal
      isOpen={isOpen}
      onClose={onClose}
      title="Add Loan or Liability"
      subtitle="Track Home Loan, Car Loan, Education Loan, or Credit Lines"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <GlassInput
          label="Loan / Facility Title"
          required
          placeholder="e.g. SBI Home Loan (Flat 402), HDFC Car Loan..."
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Loan Type
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as LiabilityType)}
              className="glass-input w-full text-xs"
            >
              <option value="home_loan" className="dark:bg-slate-900">Home Loan</option>
              <option value="vehicle_loan" className="dark:bg-slate-900">Vehicle / Car Loan</option>
              <option value="personal_loan" className="dark:bg-slate-900">Personal Loan</option>
              <option value="education_loan" className="dark:bg-slate-900">Education Loan</option>
              <option value="credit_card_outstanding" className="dark:bg-slate-900">Credit Card Debt</option>
              <option value="other" className="dark:bg-slate-900">Other Liability</option>
            </select>
          </div>

          <GlassInput
            label="Lending Institution"
            placeholder="e.g. SBI, HDFC, ICICI, Bajaj..."
            value={lender}
            onChange={(e) => setLender(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <GlassInput
            label="Original Principal (₹)"
            type="number"
            required
            placeholder="e.g. 4000000"
            value={principal}
            onChange={(e) => setPrincipal(e.target.value)}
          />

          <GlassInput
            label="Current Outstanding (₹)"
            type="number"
            placeholder="e.g. 3500000"
            value={outstanding}
            onChange={(e) => setOutstanding(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <GlassInput
            label="Annual Interest Rate (% p.a.)"
            type="number"
            step="0.05"
            required
            value={interestRate}
            onChange={(e) => setInterestRate(e.target.value)}
          />

          <GlassInput
            label="Tenure (Total Months)"
            type="number"
            required
            value={tenureMonths}
            onChange={(e) => setTenureMonths(e.target.value)}
          />
        </div>

        {principal && tenureMonths && (
          <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-xs flex justify-between items-center">
            <span className="text-slate-700 dark:text-slate-300">Calculated Monthly EMI:</span>
            <span className="font-bold text-indigo-600 dark:text-indigo-400 text-sm">
              ₹{computedEMI().toLocaleString('en-IN')}/mo
            </span>
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <GlassButton type="button" variant="ghost" onClick={onClose}>
            Cancel
          </GlassButton>
          <GlassButton type="submit" variant="primary">
            Save Liability
          </GlassButton>
        </div>
      </form>
    </GlassModal>
  );
};
