import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { Search } from 'lucide-react';

export default async function SearchPage() {
  const { userId } = await auth();
  if (!userId) redirect('/login');

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h2 className="font-sans text-lg font-semibold text-ink-900">Search</h2>
        <p className="text-sm text-ink-500 mt-1">Search across all intelligence data</p>
      </div>

      <div className="card p-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-ink-400" />
          <input
            type="text"
            placeholder="Search competitors, markets, trends..."
            className="w-full pl-10 pr-4 py-3 bg-ink-50 border border-ink-200 rounded-card text-sm text-ink-800 placeholder:text-ink-400 focus:outline-none focus:border-periwinkle"
          />
        </div>
        <p className="text-xs text-ink-400 mt-3">Press ⌘K to quick search from anywhere</p>
      </div>

      <div className="text-center py-12">
        <Search className="w-12 h-12 text-ink-300 mx-auto mb-3" />
        <p className="text-sm text-ink-500">Enter a search query to find intelligence data</p>
      </div>
    </div>
  );
}