'use client';

import React, { useState } from 'react';
import { GlassModal } from '@/components/ui/glass-modal';
import { GlassInput } from '@/components/ui/glass-input';
import { GlassButton } from '@/components/ui/glass-button';
import { useFinance } from '@/lib/context/FinanceContext';

interface AddGoalModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AddGoalModal: React.FC<AddGoalModalProps> = ({ isOpen, onClose }) => {
  const { addGoal } = useFinance();
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [currentAmount, setCurrentAmount] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [description, setDescription] = useState('');
  const [isEmergencyFund, setIsEmergencyFund] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const target = parseFloat(targetAmount);
    if (!name || !target || target <= 0) return;

    const current = parseFloat(currentAmount) || 0;

    addGoal({
      name,
      description: description || undefined,
      target_amount: target,
      current_amount: current,
      target_date: targetDate || undefined,
      is_achieved: current >= target,
      is_emergency_fund: isEmergencyFund,
      color: isEmergencyFund ? '#10b981' : '#3b82f6',
    });

    setName('');
    setTargetAmount('');
    setCurrentAmount('');
    setDescription('');
    setIsEmergencyFund(false);
    onClose();
  };

  return (
    <GlassModal
      isOpen={isOpen}
      onClose={onClose}
      title="Create Savings Target"
      subtitle="Track emergency cushion, vacation, or major asset goals"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <GlassInput
          label="Goal Name"
          required
          placeholder="e.g. 6-Month Emergency Fund, Japan Trip..."
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <div className="grid grid-cols-2 gap-3">
          <GlassInput
            label="Target Amount (₹)"
            type="number"
            required
            placeholder="e.g. 500000"
            value={targetAmount}
            onChange={(e) => setTargetAmount(e.target.value)}
          />

          <GlassInput
            label="Initial Saved (₹)"
            type="number"
            placeholder="e.g. 50000"
            value={currentAmount}
            onChange={(e) => setCurrentAmount(e.target.value)}
          />
        </div>

        <GlassInput
          label="Target Completion Date"
          type="date"
          value={targetDate}
          onChange={(e) => setTargetDate(e.target.value)}
        />

        <GlassInput
          label="Description / Purpose"
          placeholder="e.g. Reserve for unexpected medical or career gaps..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <div className="flex items-center gap-2 pt-1">
          <input
            type="checkbox"
            id="emergency-flag"
            checked={isEmergencyFund}
            onChange={(e) => setIsEmergencyFund(e.target.checked)}
            className="rounded border-zinc-300 text-indigo-600 focus:ring-indigo-500"
          />
          <label htmlFor="emergency-flag" className="text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
            Mark as primary Emergency Reserve (used for health score runway calculation)
          </label>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <GlassButton type="button" variant="ghost" onClick={onClose}>
            Cancel
          </GlassButton>
          <GlassButton type="submit" variant="primary">
            Create Goal
          </GlassButton>
        </div>
      </form>
    </GlassModal>
  );
};
