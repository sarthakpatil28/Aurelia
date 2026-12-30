import type { Metadata } from 'next';
import './globals.css';
import { ThemeProvider } from '@/lib/context/ThemeContext';
import { FinanceProvider } from '@/lib/context/FinanceContext';

export const metadata: Metadata = {
  title: 'AURELIA — Sovereign Personal Finance for India',
  description:
    'Editorial Liquid Glass personal finance, INR net worth analytics, SIP compounding lab, and AI wealth advisor tailored for India.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased min-h-screen bg-[#f6f4ef] dark:bg-[#07090e] text-[#0b1120] dark:text-slate-100">
        <ThemeProvider>
          <FinanceProvider>
            {/* Ambient champagne & emerald liquid glow mesh */}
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
