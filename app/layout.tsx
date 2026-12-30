import type { Metadata } from 'next';
import './globals.css';
import { ThemeProvider } from '@/lib/context/ThemeContext';
import { FinanceProvider } from '@/lib/context/FinanceContext';

export const metadata: Metadata = {
  title: 'AURELIA — Minimalist Personal Finance for India',
  description:
    'A calm, Notion-inspired personal finance workspace for INR net worth, budgets, SIPs, and tax insights.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased min-h-screen bg-white dark:bg-[#191919] text-[#37352f] dark:text-[#ebebea]">
        <ThemeProvider>
          <FinanceProvider>
            <div className="relative flex min-h-screen flex-col">
              {children}
            </div>
          </FinanceProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
