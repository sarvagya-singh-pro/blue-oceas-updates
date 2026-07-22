import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { Bell } from 'lucide-react';

export default async function NotificationsPage() {
  const { userId } = await auth();
  if (!userId) redirect('/login');

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h2 className="font-sans text-lg font-semibold text-ink-900">Notifications</h2>
        <p className="text-sm text-ink-500 mt-1">Stay updated with intelligence alerts</p>
      </div>

      <div className="space-y-3">
        <div className="card p-4 flex items-start gap-4 border-l-4 border-coral">
          <div className="w-10 h-10 rounded-full bg-coral/10 flex items-center justify-center flex-shrink-0">
            <Bell className="w-5 h-5 text-coral" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-ink-800">Competitor pricing change detected</p>
            <p className="text-xs text-ink-500 mt-1">TechCorp reduced enterprise pricing by 15%. This may impact your competitive position.</p>
            <p className="text-xs text-ink-400 mt-2 font-mono">2 hours ago</p>
          </div>
        </div>

        <div className="card p-4 flex items-start gap-4 border-l-4 border-ocean-teal">
          <div className="w-10 h-10 rounded-full bg-ocean-teal/10 flex items-center justify-center flex-shrink-0">
            <Bell className="w-5 h-5 text-ocean-teal" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-ink-800">New funding event in your market</p>
            <p className="text-xs text-ink-500 mt-1">DataViz raised $12M Series A. This strengthens competition in the analytics space.</p>
            <p className="text-xs text-ink-400 mt-2 font-mono">5 hours ago</p>
          </div>
        </div>

        <div className="card p-4 flex items-start gap-4 border-l-4 border-periwinkle">
          <div className="w-10 h-10 rounded-full bg-periwinkle/10 flex items-center justify-center flex-shrink-0">
            <Bell className="w-5 h-5 text-periwinkle" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-ink-800">Weekly intelligence report ready</p>
            <p className="text-xs text-ink-500 mt-1">Your weekly summary of competitive activity and market trends is available.</p>
            <p className="text-xs text-ink-400 mt-2 font-mono">1 day ago</p>
          </div>
        </div>
      </div>
    </div>
  );
}