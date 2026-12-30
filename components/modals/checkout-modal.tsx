'use client';

import React, { useState, useEffect } from 'react';
import { GlassModal } from '@/components/ui/glass-modal';
import { GlassButton } from '@/components/ui/glass-button';
import { Crown, CheckCircle2, Shield, Sparkles, AlertCircle } from 'lucide-react';
import { formatINR } from '@/lib/utils/formatters';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedPlan: 'monthly' | 'yearly';
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  selectedPlan = 'yearly',
}) => {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>(selectedPlan);

  useEffect(() => {
    setBillingCycle(selectedPlan);
  }, [selectedPlan]);

  const price = billingCycle === 'yearly' ? 1499 : 199;
  const savings = billingCycle === 'yearly' ? 'Save 37% vs Monthly' : null;

  return (
    <GlassModal
      isOpen={isOpen}
      onClose={onClose}
      title="Aurelia Premium Subscription"
      subtitle="Unlock AI Assistant, Advanced Wealth Simulations & Deep Analytics"
      maxWidth="max-w-md"
    >
      <div className="space-y-4">
        {/* Plan Toggle */}
        <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-white/5">
          <button
            type="button"
            onClick={() => setBillingCycle('monthly')}
            className={`py-2 text-xs font-semibold rounded-xl transition-all ${
              billingCycle === 'monthly'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Monthly • ₹199/mo
          </button>
          <button
            type="button"
            onClick={() => setBillingCycle('yearly')}
            className={`py-2 text-xs font-semibold rounded-xl transition-all relative ${
              billingCycle === 'yearly'
                ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-md'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Annual • ₹1,499/yr
            <span className="absolute -top-2 right-1 px-1.5 py-0.2 bg-amber-400 text-amber-950 font-bold text-[9px] rounded-full">
              BEST VALUE
            </span>
          </button>
        </div>

        {/* Pricing Summary Box */}
        <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-500/10 via-purple-500/5 to-transparent border border-indigo-500/20">
          <div className="flex justify-between items-center mb-1">
            <span className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Crown className="w-4 h-4 text-amber-500" /> Aurelia Pro Plan
            </span>
            <span className="text-lg font-bold text-slate-900 dark:text-white">
              {formatINR(price)}
            </span>
          </div>
          {savings && (
            <span className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
              {savings}
            </span>
          )}

          <div className="mt-3 pt-3 border-t border-slate-200 dark:border-white/10 space-y-1.5 text-xs text-slate-700 dark:text-slate-200">
            <div className="flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>Unlimited Google Gemini AI financial advice</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Automated spending leak detection &amp; alerts</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Section 80C, 80D &amp; NPS tax optimizer</span>
            </div>
          </div>
        </div>

        {/* Honest Gateway Status Notice */}
        <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-300 dark:border-amber-500/30 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200">
          <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold">Payment Gateway Not Yet Connected</div>
            <p className="mt-0.5 leading-relaxed text-[11px]">
              Live billing requires connecting a verified Razorpay or Stripe webhook in your deployment environment. No charge has been made and your plan remains on the Free tier.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-[11px] text-slate-600 dark:text-slate-300">
          <Shield className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>Subscriptions are only activated after server-verified payment confirmation.</span>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <GlassButton type="button" variant="primary" onClick={onClose} className="w-full">
            Close
          </GlassButton>
        </div>
      </div>
    </GlassModal>
  );
};
