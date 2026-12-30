'use client';

import React, { useState } from 'react';
import {
  Crown,
  Check,
  X,
  Sparkles,
  ShieldCheck,
  Zap,
  HelpCircle,
  ArrowRight,
} from 'lucide-react';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { GlassCard } from '@/components/ui/glass-card';
import { GlassButton } from '@/components/ui/glass-button';
import { useFinance } from '@/lib/context/FinanceContext';
import { formatINR } from '@/lib/utils/formatters';
import { CheckoutModal } from '@/components/modals/checkout-modal';

export default function PricingPage() {
  const { userProfile, upgradeSubscription } = useFinance();
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('yearly');
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  const isPremium = userProfile.subscription_tier === 'premium';

  const monthlyPrice = 199;
  const yearlyPrice = 1499;

  return (
    <DashboardShell>
      <div className="space-y-8 max-w-5xl mx-auto py-4">
        {/* Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
            <Crown className="w-3.5 h-3.5 text-amber-500" />
            <span>Commercial-Grade Financial Intelligence</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Transparent, Fair Pricing for India
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-xl mx-auto">
            Start free with full manual tracking and banking imports. Upgrade to Premium for unconstrained AI intelligence and predictive wealth simulations.
          </p>

          {/* Billing Cycle Toggle */}
          <div className="pt-4 flex items-center justify-center">
            <div className="p-1.5 rounded-2xl bg-zinc-200/60 dark:bg-slate-900 border border-slate-200 dark:border-white/5 inline-flex items-center gap-2">
              <button
                onClick={() => setBillingCycle('monthly')}
                className={`px-4 py-2 text-xs font-semibold rounded-xl transition-all ${
                  billingCycle === 'monthly'
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Monthly Billing
              </button>
              <button
                onClick={() => setBillingCycle('yearly')}
                className={`px-4 py-2 text-xs font-semibold rounded-xl transition-all relative ${
                  billingCycle === 'yearly'
                    ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-md'
                    : 'text-slate-600 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Annual Billing (Save 37%)
                <span className="ml-1.5 text-[9px] px-1.5 py-0.2 bg-amber-400 text-amber-950 font-bold rounded-full">
                  BEST VALUE
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
          {/* Free Tier Card */}
          <GlassCard className="flex flex-col justify-between !p-8 border-slate-200/60 dark:border-white/10">
            <div>
              <div className="flex justify-between items-center mb-4">
                <span className="text-xs uppercase font-bold tracking-wider text-slate-600">
                  Essential Plan
                </span>
                {!isPremium && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-zinc-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                    Current Active Tier
                  </span>
                )}
              </div>

              <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
                Aurelia Free
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                Full core financial hygiene, offline sync, and bank statement processing.
              </p>

              <div className="my-6">
                <span className="text-4xl font-extrabold text-slate-900 dark:text-white">₹0</span>
                <span className="text-xs text-slate-600 ml-1.5">Free forever</span>
              </div>

              <div className="space-y-3 text-xs text-slate-700 dark:text-slate-200">
                <div className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Unlimited Accounts & Wallets</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Manual & CSV Bank Statement Import</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Monthly Category Budgets & Rollover</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Emergency Fund & Milestone Goals</span>
                </div>
                <div className="flex items-center gap-2.5 text-slate-600">
                  <X className="w-4 h-4 text-slate-600 shrink-0" />
                  <span>AI Financial Advisor (Gemini Intelligence)</span>
                </div>
                <div className="flex items-center gap-2.5 text-slate-600">
                  <X className="w-4 h-4 text-slate-600 shrink-0" />
                  <span>Spending Leak Automated Forensics</span>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-200 dark:border-white/5">
              {isPremium ? (
                <GlassButton
                  variant="secondary"
                  className="w-full"
                  onClick={() => upgradeSubscription('free')}
                >
                  Downgrade to Free
                </GlassButton>
              ) : (
                <GlassButton variant="ghost" disabled className="w-full opacity-60">
                  Your Current Plan
                </GlassButton>
              )}
            </div>
          </GlassCard>

          {/* Premium Pro Tier Card */}
          <GlassCard className="flex flex-col justify-between !p-8 border-indigo-500/40 bg-gradient-to-br from-indigo-500/[0.07] via-purple-500/[0.03] to-transparent relative shadow-2xl">
            <div className="absolute top-0 right-8 -translate-y-1/2 px-3 py-1 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 text-amber-950 font-extrabold text-[10px] tracking-wider uppercase shadow-md">
              Most Popular
            </div>

            <div>
              <div className="flex justify-between items-center mb-4">
                <span className="text-xs uppercase font-bold tracking-wider text-indigo-500 flex items-center gap-1">
                  <Crown className="w-3.5 h-3.5 text-amber-500" /> Pro Edition
                </span>
                {isPremium && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                    Active Subscription
                  </span>
                )}
              </div>

              <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
                Aurelia Premium
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                Autonomous AI advisor, tax optimization engine, and debt payoff simulators.
              </p>

              <div className="my-6">
                <span className="text-4xl font-extrabold text-slate-900 dark:text-white">
                  {formatINR(billingCycle === 'yearly' ? yearlyPrice : monthlyPrice)}
                </span>
                <span className="text-xs text-slate-600 ml-1.5">
                  /{billingCycle === 'yearly' ? 'year' : 'month'}
                </span>
              </div>

              <div className="space-y-3 text-xs text-slate-700 dark:text-slate-200">
                <div className="flex items-center gap-2.5 font-semibold text-slate-900 dark:text-white">
                  <Sparkles className="w-4 h-4 text-indigo-500 shrink-0" />
                  <span>Unlimited Google Gemini AI Advisor</span>
                </div>
                <div className="flex items-center gap-2.5 font-semibold text-slate-900 dark:text-white">
                  <Zap className="w-4 h-4 text-amber-500 shrink-0" />
                  <span>Automatic Spending Leak Detection</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>SIP Step-Up & Compounding Simulators</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Loan Prepayment & Interest Savings Engine</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Section 80C, 80D & NPS Tax Optimization</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Multi-Device Cloud Supabase Sync</span>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-200 dark:border-white/5">
              {isPremium ? (
                <GlassButton variant="secondary" className="w-full text-emerald-600 dark:text-emerald-400">
                  <Check className="w-4 h-4" /> Active Pro Member
                </GlassButton>
              ) : (
                <GlassButton
                  variant="primary"
                  className="w-full shadow-lg shadow-indigo-500/25"
                  onClick={() => setIsCheckoutOpen(true)}
                >
                  <span>Upgrade to Premium</span>
                  <ArrowRight className="w-4 h-4" />
                </GlassButton>
              )}
            </div>
          </GlassCard>
        </div>

        {/* FAQ Section */}
        <div className="pt-8 space-y-4">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white text-center">
            Frequently Asked Questions
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <GlassCard className="p-4 space-y-1">
              <h4 className="font-bold text-slate-900 dark:text-white">What payment methods are supported?</h4>
              <p className="text-slate-600 dark:text-slate-300">
                We accept all major Indian payment rails including UPI (GPay, PhonePe, Paytm), RuPay, Visa, Mastercard, and Netbanking.
              </p>
            </GlassCard>

            <GlassCard className="p-4 space-y-1">
              <h4 className="font-bold text-slate-900 dark:text-white">Can I cancel anytime?</h4>
              <p className="text-slate-600 dark:text-slate-300">
                Yes. There is zero lock-in. When canceled, you retain full access to your data under the free tier without losing records.
              </p>
            </GlassCard>
          </div>
        </div>
      </div>

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        selectedPlan={billingCycle}
      />
    </DashboardShell>
  );
}
