'use client';

import React, { useState } from 'react';
import { GlassModal } from '@/components/ui/glass-modal';
import { GlassInput } from '@/components/ui/glass-input';
import { GlassButton } from '@/components/ui/glass-button';
import { useFinance } from '@/lib/context/FinanceContext';
import { InvestmentType } from '@/types';

interface AddInvestmentModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AddInvestmentModal: React.FC<AddInvestmentModalProps> = ({ isOpen, onClose }) => {
  const { addInvestment } = useFinance();
  const [name, setName] = useState('');
  const [type, setType] = useState<InvestmentType>('mutual_fund');
  const [investedAmount, setInvestedAmount] = useState('');
  const [currentValue, setCurrentValue] = useState('');
  const [units, setUnits] = useState('');
  const [folio, setFolio] = useState('');
  const [returnRate, setReturnRate] = useState('12');
  const [purchaseDate, setPurchaseDate] = useState(new Date().toISOString().split('T')[0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const invested = parseFloat(investedAmount);
    if (!name || isNaN(invested) || invested < 0) return;

    const current = parseFloat(currentValue) || invested;

    addInvestment({
      name,
      type,
      invested_amount: invested,
      current_value: current,
      units: units ? parseFloat(units) : undefined,
      folio_or_symbol: folio || undefined,
      expected_return_rate: parseFloat(returnRate) || 12,
      purchase_date: purchaseDate,
    });

    setName('');
    setInvestedAmount('');
    setCurrentValue('');
    setUnits('');
    setFolio('');
    onClose();
  };

  return (
    <GlassModal
      isOpen={isOpen}
      onClose={onClose}
      title="Add Investment Holding"
      subtitle="Track Mutual Funds, Stocks, PPF, EPF, Gold, NPS, or Fixed Deposits"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <GlassInput
          label="Asset / Fund Name"
          required
          placeholder="e.g. Parag Parikh Flexi Cap, PPF (SBI), HDFC Bank..."
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Asset Class
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as InvestmentType)}
              className="glass-input w-full text-xs"
            >
              <option value="mutual_fund" className="dark:bg-slate-900">Mutual Fund (Equity/Debt)</option>
              <option value="stock" className="dark:bg-slate-900">Direct Indian Stock (NSE/BSE)</option>
              <option value="gold" className="dark:bg-slate-900">Gold / Sovereign Gold Bond (SGB)</option>
              <option value="ppf" className="dark:bg-slate-900">PPF (7.1% EEE Tax Free)</option>
              <option value="epf" className="dark:bg-slate-900">EPF (8.25% Retirement)</option>
              <option value="nps" className="dark:bg-slate-900">NPS Tier-1 (80CCD)</option>
              <option value="fd" className="dark:bg-slate-900">Fixed Deposit (FD)</option>
              <option value="other" className="dark:bg-slate-900">Other Asset</option>
            </select>
          </div>

          <GlassInput
            label="Folio / Symbol / UAN"
            placeholder="e.g. 1410291/08, NSE:INFY"
            value={folio}
            onChange={(e) => setFolio(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <GlassInput
            label="Total Invested (₹)"
            type="number"
            required
            placeholder="e.g. 100000"
            value={investedAmount}
            onChange={(e) => setInvestedAmount(e.target.value)}
          />

          <GlassInput
            label="Current Valuation (₹)"
            type="number"
            placeholder="e.g. 128000"
            value={currentValue}
            onChange={(e) => setCurrentValue(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <GlassInput
            label="Purchase Date"
            type="date"
            value={purchaseDate}
            onChange={(e) => setPurchaseDate(e.target.value)}
          />

          <GlassInput
            label="Expected Return Rate (% p.a.)"
            type="number"
            value={returnRate}
            onChange={(e) => setReturnRate(e.target.value)}
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <GlassButton type="button" variant="ghost" onClick={onClose}>
            Cancel
          </GlassButton>
          <GlassButton type="submit" variant="primary">
            Save Asset
          </GlassButton>
        </div>
      </form>
    </GlassModal>
  );
};
