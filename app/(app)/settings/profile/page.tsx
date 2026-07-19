import { verifySession } from '@/lib/auth';
import { redirect } from 'next/navigation';

export default async function ProfileSettingsPage() {
  const session = await verifySession();
  if (!session) redirect('/login');

  return (
    <div className="max-w-xl mx-auto card p-8">
      <h2 className="font-sans text-lg font-semibold text-ink-900 mb-6">Profile Settings</h2>
      <form className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-ink-700 mb-1.5">Full Name</label>
          <input type="text" defaultValue="John Doe" className="input-field" />
        </div>
        <div>
          <label className="block text-sm font-medium text-ink-700 mb-1.5">Email</label>
          <input type="email" defaultValue="john@company.com" className="input-field" />
        </div>
        <div>
          <label className="block text-sm font-medium text-ink-700 mb-1.5">Job Title</label>
          <input type="text" defaultValue="VP of Strategy" className="input-field" />
        </div>
        <div>
          <label className="block text-sm font-medium text-ink-700 mb-1.5">Bio</label>
          <textarea rows={3} className="input-field resize-none" defaultValue="Strategic intelligence lead focused on competitive analysis and market positioning." />
        </div>
        <div className="pt-4">
          <button type="button" className="btn-primary">Save Changes</button>
        </div>
      </form>
    </div>
  );
}
