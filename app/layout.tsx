import type { Metadata } from 'next';
import './globals.css';
import { ThemeProvider } from '@/lib/context/ThemeContext';
import { FinanceProvider } from '@/lib/context/FinanceContext';

export const metadata: Metadata = {
  title: 'AURELIA — Intelligent Personal Finance for India',
  description:
    'Apple-inspired Liquid Glass personal finance, net worth analytics, SIP calculations, and AI assistant tailored for Indian users.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased min-h-screen bg-slate-50 dark:bg-[#08090d] text-slate-900 dark:text-zinc-100">
        <ThemeProvider>
          <FinanceProvider>
            {/* Ambient liquid glow mesh */}
            <div className="ambient-mesh" aria-hidden="true" />
            <div className="relative z-10 flex min-h-screen flex-col">
              {children}
            </div>
          </FinanceProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
