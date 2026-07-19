import { verifySession } from '@/lib/auth';
import { redirect } from 'next/navigation';

const notificationTypes = [
  { id: 'competitor-alerts', label: 'Competitor Alerts', desc: 'Price changes, product launches, hiring' },
  { id: 'funding-updates', label: 'Funding Updates', desc: 'New rounds, investor moves' },
  { id: 'market-trends', label: 'Market Trends', desc: 'Industry shifts, regulatory changes' },
  { id: 'ai-insights', label: 'AI Insights', desc: 'Generated recommendations, opportunities' },
  { id: 'weekly-digest', label: 'Weekly Digest', desc: 'Summary of all activity' },
  { id: 'security-alerts', label: 'Security Alerts', desc: 'Login attempts, password changes' },
];

export default async function NotificationSettingsPage() {
  const session = await verifySession();
  if (!session) redirect('/login');

  return (
    <div className="max-w-2xl mx-auto card p-8">
      <h2 className="font-sans text-lg font-semibold text-ink-900 mb-6">Notification Preferences</h2>
      <table className="w-full">
        <thead>
          <tr className="border-b border-ink-200">
            <th className="text-left text-xs font-mono uppercase tracking-wider text-ink-500 pb-3">Notification Type</th>
            <th className="text-center text-xs font-mono uppercase tracking-wider text-ink-500 pb-3 w-24">Email</th>
            <th className="text-center text-xs font-mono uppercase tracking-wider text-ink-500 pb-3 w-24">In-App</th>
          </tr>
        </thead>
        <tbody>
          {notificationTypes.map((type) => (
            <tr key={type.id} className="border-b border-ink-100 last:border-0">
              <td className="py-4">
                <p className="text-sm font-medium text-ink-800">{type.label}</p>
                <p className="text-xs text-ink-400">{type.desc}</p>
              </td>
              <td className="text-center py-4">
                <input type="checkbox" defaultChecked className="w-4 h-4 rounded border-ink-300 text-periwinkle focus:ring-periwinkle" />
              </td>
              <td className="text-center py-4">
                <input type="checkbox" defaultChecked className="w-4 h-4 rounded border-ink-300 text-periwinkle focus:ring-periwinkle" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="pt-6">
        <button className="btn-primary">Save Preferences</button>
      </div>
    </div>
  );
}
