import { verifySession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { Trash2 } from 'lucide-react';

const members = [
  { name: 'John Doe', email: 'john@company.com', role: 'Admin', status: 'Active' },
  { name: 'Sarah Chen', email: 'sarah@company.com', role: 'Editor', status: 'Active' },
  { name: 'Mike Ross', email: 'mike@company.com', role: 'Viewer', status: 'Pending' },
];

export default async function OrganizationSettingsPage() {
  const session = await verifySession();
  if (!session) redirect('/login');

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="card p-8">
        <h2 className="font-sans text-lg font-semibold text-ink-900 mb-6">Organization Settings</h2>
        <form className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-ink-700 mb-1.5">Company Name</label>
            <input type="text" defaultValue="Acme Corporation" className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-ink-700 mb-1.5">Website</label>
            <input type="url" defaultValue="https://acme.com" className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-ink-700 mb-1.5">Industry</label>
            <input type="text" defaultValue="Enterprise Software" className="input-field" />
          </div>
          <div className="pt-4">
            <button type="button" className="btn-primary">Save Changes</button>
          </div>
        </form>
      </div>

      <div className="card p-6">
        <h3 className="font-sans font-semibold text-sm text-ink-800 mb-4">Team Members</h3>
        <div className="space-y-3">
          {members.map((member) => (
            <div key={member.email} className="flex items-center justify-between p-3 bg-ink-50 rounded-card">
              <div>
                <p className="text-sm font-medium text-ink-800">{member.name}</p>
                <p className="text-xs text-ink-400">{member.email}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className={`text-xs font-mono px-2 py-1 rounded ${
                  member.role === 'Admin' ? 'bg-periwinkle/10 text-periwinkle' :
                  member.role === 'Editor' ? 'bg-ocean-teal/10 text-ocean-teal' :
                  'bg-ink-100 text-ink-500'
                }`}>{member.role}</span>
                <span className={`text-xs ${member.status === 'Active' ? 'text-ocean-teal' : 'text-amber'}`}>{member.status}</span>
                <button className="p-1.5 hover:bg-coral/10 rounded transition-colors">
                  <Trash2 className="w-3.5 h-3.5 text-ink-400 hover:text-coral" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
