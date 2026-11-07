'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Lock,
  Mail,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import { GlassCard } from '@/components/ui/glass-card';
import { GlassButton } from '@/components/ui/glass-button';
import { GlassInput } from '@/components/ui/glass-input';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const supabaseConfigured = isSupabaseConfigured();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg('');

    if (supabaseConfigured) {
      try {
        const supabase = createClient();
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) {
          setErrorMsg(error.message);
          setIsLoading(false);
          return;
        }
      } catch (err: any) {
        setErrorMsg(err.message || 'Authentication error');
        setIsLoading(false);
        return;
      }
    }

    // Default successful redirect
    router.push('/dashboard');
  };

  const handleDemoLogin = () => {
    router.push('/dashboard');
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center px-4 py-12 selection:bg-indigo-500/30">
      <div className="w-full max-w-md space-y-6">
        {/* Brand */}
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-2 group">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 to-blue-500 flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-indigo-500/30">
              A
            </div>
            <span className="font-extrabold text-xl tracking-tight text-zinc-900 dark:text-white">
              AURELIA
            </span>
          </Link>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-white">
            Access Your Financial Vault
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Apple Liquid Glass security for your wealth and banking records.
          </p>
        </div>

        {/* Card */}
        <GlassCard className="!p-8 space-y-5 border border-white/20 dark:border-white/10 shadow-2xl">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <GlassInput
              label="Email Address"
              type="email"
              required
              placeholder="sarthak@example.com"
              icon={<Mail className="w-4 h-4" />}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <GlassInput
              label="Password"
              type="password"
              required
              placeholder="••••••••"
              icon={<Lock className="w-4 h-4" />}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <GlassButton
              type="submit"
              variant="primary"
              disabled={isLoading}
              className="w-full !py-2.5"
            >
              <span>{isLoading ? 'Signing In...' : 'Sign In'}</span>
              <ArrowRight className="w-4 h-4" />
            </GlassButton>
          </form>

          <div className="relative flex items-center justify-center py-2">
            <div className="border-t border-zinc-200 dark:border-zinc-800 w-full" />
            <span className="bg-white/80 dark:bg-zinc-900 px-3 text-[11px] text-zinc-400 uppercase font-semibold absolute">
              or
            </span>
          </div>

          {/* Quick Demo Access */}
          <GlassButton
            type="button"
            variant="secondary"
            onClick={handleDemoLogin}
            className="w-full text-indigo-600 dark:text-indigo-400 !py-2.5"
            icon={<Sparkles className="w-4 h-4 text-indigo-500" />}
          >
            Launch Instant Demo Sandbox
          </GlassButton>

          <div className="text-center text-xs text-zinc-500 dark:text-zinc-400 pt-2">
            Don't have an account?{' '}
            <Link
              href="/auth/register"
              className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Create Account
            </Link>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
