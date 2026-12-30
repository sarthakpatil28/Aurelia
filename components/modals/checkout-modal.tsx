'use client';

import React, { useState } from 'react';
import { GlassModal } from '@/components/ui/glass-modal';
import { GlassButton } from '@/components/ui/glass-button';
import { useFinance } from '@/lib/context/FinanceContext';
import { Crown, CheckCircle2, Shield, QrCode, CreditCard, Sparkles } from 'lucide-react';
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
  const { upgradeSubscription } = useFinance();
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>(selectedPlan);
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card'>('upi');
  const [upiId, setUpiId] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const price = billingCycle === 'yearly' ? 1499 : 199;
  const savings = billingCycle === 'yearly' ? 'Save 37% vs Monthly' : null;

  const handleSimulatedPayment = (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);

    setTimeout(() => {
      upgradeSubscription('premium');
      setIsProcessing(false);
      setIsSuccess(true);
      setTimeout(() => {
        setIsSuccess(false);
        onClose();
      }, 2000);
    }, 1500);
  };

  return (
    <GlassModal
      isOpen={isOpen}
      onClose={onClose}
      title="Aurelia Premium Subscription"
      subtitle="Unlock AI Assistant, Advanced Monte Carlo Simulations & Deep Analytics"
      maxWidth="max-w-md"
    >
      {isSuccess ? (
        <div className="py-8 flex flex-col items-center justify-center text-center space-y-3">
          <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-500 flex items-center justify-center">
            <CheckCircle2 className="w-10 h-10 animate-pulse" />
          </div>
          <h4 className="text-xl font-bold text-slate-900 dark:text-white">
            Welcome to Aurelia Premium!
          </h4>
          <p className="text-xs text-slate-600 dark:text-slate-300 max-w-xs">
            Your sandbox entitlement has been activated. All AI insights and advanced wealth simulations are now unlocked.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSimulatedPayment} className="space-y-4">
          {/* Plan Toggle */}
          <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-white/5">
            <button
              type="button"
              onClick={() => setBillingCycle('monthly')}
              className={`py-2 text-xs font-semibold rounded-xl transition-all ${
                billingCycle === 'monthly'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 dark:hover:text-white'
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
                  : 'text-slate-600 hover:text-slate-900 dark:hover:text-white'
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
              <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                {savings}
              </span>
            )}

            <div className="mt-3 pt-3 border-t border-slate-200 dark:border-white/10 space-y-1.5 text-xs text-slate-700 dark:text-slate-200">
              <div className="flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                <span>Unlimited Google Gemini AI financial advice</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                <span>Automated spending leak detection & alerts</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                <span>Section 80C, 80D & NPS tax optimizer</span>
              </div>
            </div>
          </div>

          {/* Sandbox Payment Method Selector */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Payment Channel (India Gateway Sandbox)
              </label>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-slate-800 text-slate-600">
                Test Mode Ready
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPaymentMethod('upi')}
                className={`p-3 rounded-xl border text-xs font-medium flex items-center justify-center gap-2 transition-all ${
                  paymentMethod === 'upi'
                    ? 'border-indigo-500 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400'
                    : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                <QrCode className="w-4 h-4" /> UPI / QR
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod('card')}
                className={`p-3 rounded-xl border text-xs font-medium flex items-center justify-center gap-2 transition-all ${
                  paymentMethod === 'card'
                    ? 'border-indigo-500 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400'
                    : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                <CreditCard className="w-4 h-4" /> Cards & Netbanking
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 text-[11px] text-slate-600 dark:text-slate-300">
            <Shield className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>256-bit SSL encrypted. Cancel anytime with zero lock-in.</span>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <GlassButton type="button" variant="ghost" onClick={onClose}>
              Cancel
            </GlassButton>
            <GlassButton
              type="submit"
              variant="primary"
              disabled={isProcessing}
              className="w-full"
            >
              {isProcessing
                ? 'Authorizing Sandbox Gateway...'
                : `Activate Premium for ${formatINR(price)}`}
            </GlassButton>
          </div>
        </form>
      )}
    </GlassModal>
  );
};
