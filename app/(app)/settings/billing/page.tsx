import { verifySession } from '@/lib/auth';
import { redirect } from 'next/navigation';

const invoices = [
  { id: 'INV-2026-007', date: 'Jul 1, 2026', amount: '$299.00', status: 'Paid' },
  { id: 'INV-2026-006', date: 'Jun 1, 2026', amount: '$299.00', status: 'Paid' },
  { id: 'INV-2026-005', date: 'May 1, 2026', amount: '$299.00', status: 'Paid' },
  { id: 'INV-2026-004', date: 'Apr 1, 2026', amount: '$299.00', status: 'Paid' },
];

export default async function BillingSettingsPage() {
  const session = await verifySession();
  if (!session) redirect('/login');

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="card p-8">
        <h2 className="font-sans text-lg font-semibold text-ink-900 mb-6">Billing</h2>
        <div className="p-5 bg-periwinkle/5 border border-periwinkle/10 rounded-card mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-ink-500">Current Plan</span>
            <span className="text-xs font-mono text-periwinkle bg-periwinkle/10 px-2 py-1 rounded">Growth</span>
          </div>
          <p className="mono-stat text-3xl font-semibold text-ink-900">$299<span className="text-base text-ink-500">/mo</span></p>
          <div className="mt-4">
            <div className="flex justify-between text-xs mb-1">
              <span className="text-ink-500">API calls used</span>
              <span className="font-mono text-ink-600">45,231 / 100,000</span>
            </div>
            <div className="h-2 bg-ink-200 rounded-full">
              <div className="h-full bg-periwinkle rounded-full" style={{ width: '45%' }} />
            </div>
          </div>
        </div>
        <button className="btn-secondary">Upgrade Plan</button>
      </div>

      <div className="card p-6">
        <h3 className="font-sans font-semibold text-sm text-ink-800 mb-4">Invoice History</h3>
        <table className="w-full">
          <thead>
            <tr className="border-b border-ink-200">
              <th className="text-left text-xs font-mono uppercase tracking-wider text-ink-500 pb-3">Invoice</th>
              <th className="text-left text-xs font-mono uppercase tracking-wider text-ink-500 pb-3">Date</th>
              <th className="text-right text-xs font-mono uppercase tracking-wider text-ink-500 pb-3">Amount</th>
              <th className="text-right text-xs font-mono uppercase tracking-wider text-ink-500 pb-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {invoices.map((inv) => (
              <tr key={inv.id} className="border-b border-ink-100 last:border-0">
                <td className="py-3 text-sm text-ink-700 font-mono">{inv.id}</td>
                <td className="py-3 text-sm text-ink-500">{inv.date}</td>
                <td className="py-3 text-sm text-ink-800 font-mono text-right">{inv.amount}</td>
                <td className="py-3 text-right">
                  <span className="text-xs text-ocean-teal font-medium">{inv.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
