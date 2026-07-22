import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { Settings, User } from 'lucide-react';

export default async function ProfileSettingsPage() {
  const { userId } = await auth();
  if (!userId) redirect('/login');

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h2 className="font-sans text-lg font-semibold text-ink-900">Profile Settings</h2>
        <p className="text-sm text-ink-500 mt-1">Manage your personal information</p>
      </div>

      <div className="card p-6 space-y-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-periwinkle/10 flex items-center justify-center">
            <User className="w-8 h-8 text-periwinkle" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-ink-800">User Profile</h3>
            <p className="text-xs text-ink-500">Managed by Clerk authentication</p>
          </div>
        </div>

        <div className="hairline" />

        <div className="space-y-4">
          <div>
            <label className="block text-xs text-ink-500 mb-1">Full Name</label>
            <input
              type="text"
              placeholder="Your name"
              className="w-full px-3 py-2 bg-ink-50 border border-ink-200 rounded-card text-sm text-ink-800 focus:outline-none focus:border-periwinkle"
            />
          </div>

          <div>
            <label className="block text-xs text-ink-500 mb-1">Email</label>
            <input
              type="email"
              placeholder="your@email.com"
              className="w-full px-3 py-2 bg-ink-50 border border-ink-200 rounded-card text-sm text-ink-800 focus:outline-none focus:border-periwinkle"
            />
          </div>

          <div>
            <label className="block text-xs text-ink-500 mb-1">Role</label>
            <input
              type="text"
              disabled
              value="Member"
              className="w-full px-3 py-2 bg-ink-100 border border-ink-200 rounded-card text-sm text-ink-500"
            />
          </div>
        </div>

        <div className="hairline" />

        <div className="flex justify-end gap-3">
          <button className="btn-secondary">Cancel</button>
          <button className="btn-primary">Save Changes</button>
        </div>
      </div>
    </div>
  );
}