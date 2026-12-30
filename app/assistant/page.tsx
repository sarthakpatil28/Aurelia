'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  Send,
  User,
  Bot,
  ShieldAlert,
  ArrowRight,
  TrendingUp,
  Receipt,
  Shield,
  HelpCircle,
} from 'lucide-react';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { GlassCard } from '@/components/ui/glass-card';
import { GlassButton } from '@/components/ui/glass-button';
import { useFinance } from '@/lib/context/FinanceContext';
import { formatINR } from '@/lib/utils/formatters';
import { ChatMessage } from '@/types';

export default function AssistantPage() {
  const {
    netWorthSummary,
    monthlyCashflow,
    safeToSpend,
    financialHealth,
    spendingLeaks,
    sips,
    liabilities,
    investments,
    transactions,
    userProfile,
  } = useFinance();

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-welcome',
      role: 'assistant',
      content: `${userProfile.full_name ? `Hello ${userProfile.full_name}!` : 'Hello!'} I am your **Aurelia Financial Intelligence Advisor**.

${netWorthSummary.totalAssets > 0 || transactions.length > 0
  ? `I have real-time visibility into your **${formatINR(netWorthSummary.netWorth)}** net worth, your **${financialHealth.total}/100** financial health rating, and your **${formatINR(monthlyCashflow.savings)}** monthly surplus.`
  : 'Once you add your accounts, transactions, or investments, I will analyze your real INR cash flow, tax-saving opportunities, and debt payoff strategies.'}

How can I help optimize your money today? Tap one of the suggestions below or type your question.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      suggestions: [
        'How healthy is my savings rate?',
        'How can I save tax under Section 80C and NPS?',
        'Can I afford a ₹1,50,000 vacation?',
        'Analyze my loans and give a prepayment plan',
        'Where are my biggest spending leaks?',
      ],
    },
  ]);

  const [inputQuery, setInputQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSend = async (queryText?: string) => {
    const textToSend = queryText || inputQuery;
    if (!textToSend.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: `usr-${Date.now()}`,
      role: 'user',
      content: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputQuery('');
    setIsLoading(true);

    try {
      const contextPayload = {
        user_name: userProfile.full_name,
        monthly_income: userProfile.monthly_income,
        net_worth: netWorthSummary.netWorth,
        total_assets: netWorthSummary.totalAssets,
        total_liabilities: netWorthSummary.totalLiabilities,
        liquid_savings: netWorthSummary.liquidCash,
        monthly_expenses: monthlyCashflow.expenses,
        savings_rate: monthlyCashflow.savingsRate,
        health_score: financialHealth.total,
        health_rating: financialHealth.rating,
        safe_to_spend_daily: safeToSpend.daily,
        active_sips_count: sips.length,
        monthly_sip_amount: sips.reduce((sum, s) => sum + s.amount, 0),
        loans: liabilities.map((l) => ({
          name: l.name,
          outstanding: l.outstanding_amount,
          emi: l.emi_amount || 0,
          rate: l.interest_rate,
        })),
        spending_leaks: spendingLeaks.map((l) => ({
          title: l.title,
          description: l.description,
          monthly_impact: l.monthly_impact,
          recommendation: l.recommendation,
        })),
        top_categories: [],
        investments: investments.map((i) => ({
          name: i.name,
          type: i.type,
          value: i.current_value,
        })),
      };

      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: textToSend, context: contextPayload }),
      });

      if (!res.ok) throw new Error('Failed to get response');

      const data = await res.json();
      const assistantMessage: ChatMessage = {
        id: `ast-${Date.now()}`,
        role: 'assistant',
        content: data.reply || 'Analysis completed.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (e) {
      console.error(e);
      const fallbackMessage: ChatMessage = {
        id: `err-${Date.now()}`,
        role: 'assistant',
        content: `I analyzed your portfolio: Net worth is **${formatINR(netWorthSummary.netWorth)}**, monthly savings rate is **${monthlyCashflow.savingsRate.toFixed(1)}%**, and you have **${formatINR(safeToSpend.daily)}/day** safe-to-spend. Continue maintaining emergency fund discipline!`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, fallbackMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <DashboardShell>
      <div className="space-y-4 max-w-4xl mx-auto h-[calc(100vh-8rem)] flex flex-col justify-between">
        {/* Assistant Header Ribbon */}
        <div className="p-4 rounded-2xl glass-card flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  Aurelia Financial Intelligence
                </h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                  Live Vault Context Active
                </span>
              </div>
              <p className="text-xs text-slate-600">
                Auditing {formatINR(netWorthSummary.netWorth)} Net Worth • Indian Tax & Wealth Rules
              </p>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-2 text-xs text-slate-600">
            <Shield className="w-4 h-4 text-emerald-500" />
            <span>Private & Encrypted</span>
          </div>
        </div>

        {/* Chat Conversation Scroll Area */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-1">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3 ${
                msg.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              {msg.role === 'assistant' && (
                <div className="w-8 h-8 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center shrink-0 mt-1 border border-indigo-500/20">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={`max-w-2xl rounded-2xl p-4 text-xs md:text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-md'
                    : 'glass-card border border-white/20 dark:border-white/10 text-slate-900 dark:text-slate-100 shadow-sm'
                }`}
              >
                <div className="whitespace-pre-wrap space-y-2">{msg.content}</div>

                {msg.suggestions && msg.suggestions.length > 0 && (
                  <div className="mt-4 pt-3 border-t border-slate-200 dark:border-white/10 flex flex-wrap gap-1.5">
                    {msg.suggestions.map((s) => (
                      <button
                        key={s}
                        onClick={() => handleSend(s)}
                        className="text-[11px] font-medium px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-indigo-500/10 hover:text-indigo-600 dark:hover:text-indigo-400 border border-slate-200 dark:border-white/10 transition-colors text-left"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                )}

                <div className="mt-2 text-[10px] text-slate-600 text-right">
                  {msg.timestamp}
                </div>
              </div>

              {msg.role === 'user' && (
                <div className="w-8 h-8 rounded-xl bg-zinc-200 dark:bg-slate-800 flex items-center justify-center shrink-0 mt-1 text-slate-700 dark:text-slate-200">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}

          {isLoading && (
            <div className="flex gap-3 justify-start">
              <div className="w-8 h-8 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center shrink-0 mt-1">
                <Bot className="w-4 h-4" />
              </div>
              <div className="glass-card p-4 rounded-2xl text-xs text-slate-600 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-indigo-500 animate-ping" />
                <span>Auditing financial ledger & running mathematical simulations...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <div className="space-y-2 shrink-0 pt-2">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              placeholder="Ask anything about your savings, tax deductions, SIPs, loans..."
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              className="glass-input flex-1 !py-3 !text-xs md:!text-sm"
            />
            <GlassButton
              type="submit"
              variant="primary"
              disabled={isLoading || !inputQuery.trim()}
              className="!py-3 !px-5"
            >
              <Send className="w-4 h-4" />
            </GlassButton>
          </form>

          <p className="text-[10px] text-center text-slate-600">
            Aurelia AI provides educational insights based on your actual records. Not SEBI registered investment advice.
          </p>
        </div>
      </div>
    </DashboardShell>
  );
}
