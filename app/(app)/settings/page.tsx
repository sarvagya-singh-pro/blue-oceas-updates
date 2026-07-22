import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { Settings } from 'lucide-react';

export default async function SettingsPage() {
  const { userId } = await auth();
  if (!userId) redirect('/login');

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h2 className="font-sans text-lg font-semibold text-ink-900">Settings</h2>
        <p className="text-sm text-ink-500 mt-1">Manage your account and preferences</p>
      </div>

      <div className="card p-6 space-y-6">
        <div>
          <h3 className="text-sm font-semibold text-ink-800 mb-3">Profile</h3>
          <div className="space-y-3">
            <div>
              <label className="block text-xs text-ink-500 mb-1">Display Name</label>
              <input
                type="text"
                defaultValue="User"
                className="w-full px-3 py-2 bg-ink-50 border border-ink-200 rounded-card text-sm text-ink-800 focus:outline-none focus:border-periwinkle"
              />
            </div>
            <div>
              <label className="block text-xs text-ink-500 mb-1">Email</label>
              <input
                type="email"
                disabled
                className="w-full px-3 py-2 bg-ink-100 border border-ink-200 rounded-card text-sm text-ink-500"
              />
            </div>
          </div>
        </div>

        <div className="hairline" />

        <div>
          <h3 className="text-sm font-semibold text-ink-800 mb-3">Preferences</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-ink-700">Email Notifications</p>
                <p className="text-xs text-ink-500">Receive alerts via email</p>
              </div>
              <input type="checkbox" defaultChecked className="w-4 h-4" />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-ink-700">Dashboard Auto-refresh</p>
                <p className="text-xs text-ink-500">Automatically update dashboard data</p>
              </div>
              <input type="checkbox" defaultChecked className="w-4 h-4" />
            </div>
          </div>
        </div>

        <div className="hairline" />

        <div className="flex justify-end">
          <button className="btn-primary">Save Changes</button>
        </div>
      </div>
    </div>
  );
}