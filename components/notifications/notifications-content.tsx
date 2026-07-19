'use client';

import { Users, DollarSign, TrendingUp, Bot } from 'lucide-react';
import {
  useMarkAllNotificationsAsRead,
  useMarkNotificationAsRead,
  useNotifications,
} from '@/hooks/queries/use-notifications';
import { useNotificationStore } from '@/stores/use-notification-store';
import { cn } from '@/lib/utils';

const iconMap = {
  competitor: Users,
  funding: DollarSign,
  trend: TrendingUp,
  ai: Bot,
};

function formatRelativeTime(date: Date): string {
  const diffMs = Date.now() - date.getTime();
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  if (hours < 1) return 'Just now';
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export default function NotificationsContent() {
  const filter = useNotificationStore((s) => s.filter);
  const setFilter = useNotificationStore((s) => s.setFilter);
  const { notifications, isLoading, isError } = useNotifications();
  const markAsRead = useMarkNotificationAsRead();
  const markAllAsRead = useMarkAllNotificationsAsRead();

  const filters = [
    { value: 'all' as const, label: 'All' },
    { value: 'unread' as const, label: 'Unread' },
    { value: 'competitor' as const, label: 'Competitor' },
    { value: 'funding' as const, label: 'Funding' },
    { value: 'trend' as const, label: 'Trend' },
    { value: 'ai' as const, label: 'AI' },
  ];

  if (isLoading) {
    return <p className="text-sm text-ink-400">Loading notifications...</p>;
  }

  if (isError) {
    return <p className="text-sm text-coral">Failed to load notifications.</p>;
  }

  return (
    <div className="max-w-2xl space-y-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-sans font-semibold text-sm text-ink-800">Notifications</h2>
        <button
          onClick={() => markAllAsRead.mutate()}
          disabled={markAllAsRead.isPending}
          className="text-xs text-periwinkle hover:underline disabled:opacity-50"
        >
          Mark all as read
        </button>
      </div>

      <div className="flex flex-wrap gap-2 mb-2">
        {filters.map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={cn(
              'px-2.5 py-1 rounded-card text-xs transition-colors',
              filter === f.value
                ? 'bg-periwinkle/10 text-periwinkle'
                : 'bg-ink-100 text-ink-500 hover:text-ink-700'
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {notifications.map((notif) => {
        const Icon = iconMap[notif.type];
        return (
          <div
            key={notif.id}
            onClick={() => !notif.read && markAsRead.mutate(notif.id)}
            className={cn(
              'card p-4 flex items-start gap-4 cursor-pointer hover:border-periwinkle/20 transition-colors',
              !notif.read && 'border-l-2 border-l-periwinkle'
            )}
          >
            <div
              className={cn(
                'w-8 h-8 rounded-card flex items-center justify-center flex-shrink-0',
                notif.type === 'competitor' && 'bg-coral/10',
                notif.type === 'funding' && 'bg-ocean-teal/10',
                notif.type === 'trend' && 'bg-amber/10',
                notif.type === 'ai' && 'bg-periwinkle/10'
              )}
            >
              <Icon
                className={cn(
                  'w-4 h-4',
                  notif.type === 'competitor' && 'text-coral',
                  notif.type === 'funding' && 'text-ocean-teal',
                  notif.type === 'trend' && 'text-amber',
                  notif.type === 'ai' && 'text-periwinkle'
                )}
              />
            </div>
            <div className="flex-1 min-w-0">
              <p
                className={cn(
                  'text-sm',
                  notif.read ? 'text-ink-500' : 'text-ink-800 font-medium'
                )}
              >
                {notif.message}
              </p>
              <span className="text-xs font-mono text-ink-400">
                {formatRelativeTime(notif.timestamp)}
              </span>
            </div>
            {!notif.read && (
              <div className="w-2 h-2 bg-periwinkle rounded-full flex-shrink-0 mt-1.5" />
            )}
          </div>
        );
      })}
    </div>
  );
}
