import { verifySession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { Trash2, Copy } from 'lucide-react';

const sessions = [
  { device: 'Chrome on macOS', location: 'San Francisco, CA', lastActive: 'Now' },
  { device: 'Safari on iPhone', location: 'San Francisco, CA', lastActive: '2h ago' },
  { device: 'Firefox on Windows', location: 'New York, NY', lastActive: '3d ago' },
];

const apiKeys = [
  { id: 'key_abc123', created: 'Jun 15, 2026', lastUsed: '2h ago' },
  { id: 'key_def456', created: 'May 1, 2026', lastUsed: '1d ago' },
];

export default async function SecuritySettingsPage() {
  const session = await verifySession();
  if (!session) redirect('/login');

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="card p-8">
        <h2 className="font-sans text-lg font-semibold text-ink-900 mb-6">Security</h2>

        <div className="space-y-6">
          <div>
            <h3 className="font-sans font-semibold text-sm text-ink-800 mb-3">Password</h3>
            <div className="space-y-3">
              <input type="password" placeholder="Current password" className="input-field" />
              <input type="password" placeholder="New password" className="input-field" />
              <input type="password" placeholder="Confirm new password" className="input-field" />
            </div>
            <button className="btn-primary mt-3">Update Password</button>
          </div>

          <div className="hairline" />

          <div>
            <h3 className="font-sans font-semibold text-sm text-ink-800 mb-3">Two-Factor Authentication</h3>
            <div className="flex items-center justify-between p-4 bg-ink-50 rounded-card">
              <div>
                <p className="text-sm font-medium text-ink-800">Authenticator App</p>
                <p className="text-xs text-ink-400">Not enabled</p>
              </div>
              <button className="btn-secondary text-xs">Enable</button>
            </div>
          </div>
        </div>
      </div>

      <div className="card p-6">
        <h3 className="font-sans font-semibold text-sm text-ink-800 mb-4">Active Sessions</h3>
        <div className="space-y-3">
          {sessions.map((s, i) => (
            <div key={i} className="flex items-center justify-between p-3 bg-ink-50 rounded-card">
              <div>
                <p className="text-sm font-medium text-ink-800">{s.device}</p>
                <p className="text-xs text-ink-400">{s.location} • {s.lastActive}</p>
              </div>
              {i === 0 ? (
                <span className="text-xs text-ocean-teal font-medium">Current</span>
              ) : (
                <button className="p-1.5 hover:bg-coral/10 rounded transition-colors">
                  <Trash2 className="w-3.5 h-3.5 text-ink-400 hover:text-coral" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="card p-6">
        <h3 className="font-sans font-semibold text-sm text-ink-800 mb-4">API Keys</h3>
        <div className="space-y-3">
          {apiKeys.map((key) => (
            <div key={key.id} className="flex items-center justify-between p-3 bg-ink-50 rounded-card">
              <div>
                <p className="text-sm font-mono text-ink-700">{key.id.slice(0, 8)}••••••••</p>
                <p className="text-xs text-ink-400">Created {key.created} • Last used {key.lastUsed}</p>
              </div>
              <div className="flex items-center gap-2">
                <button className="p-1.5 hover:bg-ink-100 rounded transition-colors">
                  <Copy className="w-3.5 h-3.5 text-ink-400" />
                </button>
                <button className="p-1.5 hover:bg-coral/10 rounded transition-colors">
                  <Trash2 className="w-3.5 h-3.5 text-ink-400 hover:text-coral" />
                </button>
              </div>
            </div>
          ))}
        </div>
        <button className="btn-secondary w-full mt-4">Generate New API Key</button>
      </div>
    </div>
  );
}
