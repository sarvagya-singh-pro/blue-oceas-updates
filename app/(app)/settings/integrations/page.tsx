import { verifySession } from '@/lib/auth';
import { redirect } from 'next/navigation';

const integrations = [
  { name: 'Google Workspace', connected: true, icon: 'G' },
  { name: 'Slack', connected: true, icon: 'S' },
  { name: 'GitHub', connected: false, icon: 'GH' },
  { name: 'Notion', connected: false, icon: 'N' },
  { name: 'Google Calendar', connected: true, icon: 'C' },
  { name: 'Salesforce', connected: false, icon: 'SF' },
];

export default async function IntegrationsSettingsPage() {
  const session = await verifySession();
  if (!session) redirect('/login');

  return (
    <div className="max-w-2xl mx-auto card p-8">
      <h2 className="font-sans text-lg font-semibold text-ink-900 mb-6">Integrations</h2>
      <div className="space-y-3">
        {integrations.map((integration) => (
          <div key={integration.name} className="flex items-center justify-between p-4 bg-ink-50 rounded-card">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-paper rounded-card flex items-center justify-center border border-ink-200">
                <span className="text-xs font-mono font-semibold text-ink-600">{integration.icon}</span>
              </div>
              <span className="text-sm font-medium text-ink-800">{integration.name}</span>
            </div>
            <button className={`text-sm px-4 py-1.5 rounded-card transition-colors ${
              integration.connected
                ? 'text-coral border border-coral/30 hover:bg-coral/5'
                : 'text-periwinkle border border-periwinkle/30 hover:bg-periwinkle/5'
            }`}>
              {integration.connected ? 'Disconnect' : 'Connect'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
