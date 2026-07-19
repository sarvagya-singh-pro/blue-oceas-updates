import Link from 'next/link';
import { DollarSign } from 'lucide-react';

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-paper">
      <nav className="h-14 flex items-center justify-between px-6 lg:px-12 border-b border-ink-200 bg-paper/80 backdrop-blur-sm sticky top-0 z-50">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-7 h-7 bg-periwinkle rounded-card flex items-center justify-center">
            <DollarSign className="w-4 h-4 text-white" />
          </div>
          <span className="font-sans font-semibold text-sm text-ink-800">Blue Ocean</span>
        </Link>
        <div className="flex items-center gap-3">
          <Link href="/login" className="text-sm text-ink-600 hover:text-ink-900">Sign In</Link>
          <Link href="/register" className="btn-primary text-sm">Get Started</Link>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-6 py-20">
        <div className="text-center mb-12">
          <h1 className="font-display text-4xl text-ink-900 mb-4">Pricing</h1>
          <p className="text-sm text-ink-500">Choose the plan that fits your competitive intelligence needs.</p>
        </div>

        <div className="card overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-ink-200">
                <th className="text-left p-6 text-xs font-mono uppercase tracking-wider text-ink-500">Feature</th>
                <th className="text-center p-6 text-xs font-mono uppercase tracking-wider text-ink-500 w-40">Starter</th>
                <th className="text-center p-6 text-xs font-mono uppercase tracking-wider text-periwinkle w-40 bg-periwinkle/5">Growth</th>
                <th className="text-center p-6 text-xs font-mono uppercase tracking-wider text-ink-500 w-40">Enterprise</th>
              </tr>
            </thead>
            <tbody>
              {[
                { feature: 'Competitors tracked', starter: '5', growth: '25', enterprise: 'Unlimited' },
                { feature: 'AI Copilot queries', starter: '50/mo', growth: '500/mo', enterprise: 'Unlimited' },
                { feature: 'Executive briefings', starter: 'Weekly', growth: 'Daily', enterprise: 'Real-time' },
                { feature: 'Market reports', starter: '—', growth: '✓', enterprise: '✓' },
                { feature: 'Threat alerts', starter: 'Email only', growth: 'Email + In-app', enterprise: 'All channels' },
                { feature: 'API access', starter: '—', growth: '—', enterprise: '✓' },
                { feature: 'Custom integrations', starter: '—', growth: '—', enterprise: '✓' },
                { feature: 'Dedicated support', starter: '—', growth: '—', enterprise: '✓' },
              ].map((row, i) => (
                <tr key={i} className="border-b border-ink-100 last:border-0">
                  <td className="p-6 text-sm text-ink-700">{row.feature}</td>
                  <td className="p-6 text-center text-sm text-ink-500">{row.starter}</td>
                  <td className="p-6 text-center text-sm text-ink-700 bg-periwinkle/5">{row.growth}</td>
                  <td className="p-6 text-center text-sm text-ink-500">{row.enterprise}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="grid grid-cols-3 border-t border-ink-200">
            <div className="p-6 text-center">
              <p className="mono-stat text-2xl font-semibold text-ink-900">$0</p>
              <p className="text-xs text-ink-400 mb-4">/mo</p>
              <Link href="/register" className="btn-secondary text-xs w-full block">Get Started</Link>
            </div>
            <div className="p-6 text-center bg-periwinkle/5">
              <p className="mono-stat text-2xl font-semibold text-ink-900">$299</p>
              <p className="text-xs text-ink-400 mb-4">/mo</p>
              <Link href="/register" className="btn-primary text-xs w-full block">Start Free Trial</Link>
            </div>
            <div className="p-6 text-center">
              <p className="mono-stat text-2xl font-semibold text-ink-900">Custom</p>
              <p className="text-xs text-ink-400 mb-4">Talk to sales</p>
              <Link href="#" className="btn-secondary text-xs w-full block">Contact Sales</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
