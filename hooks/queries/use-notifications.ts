'use client';

import { useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  getNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from '@/lib/api/notifications';
import { queryKeys, STALE_TIMES } from '@/lib/query/query-keys';
import type { NotificationItem } from '@/types';
import { useNotificationStore } from '@/stores/use-notification-store';

function countUnread(notifications: NotificationItem[]): number {
  return notifications.filter((n) => !n.read).length;
}

export function useNotifications() {
  const setUnreadCount = useNotificationStore((s) => s.setUnreadCount);
  const filter = useNotificationStore((s) => s.filter);

  const query = useQuery({
    queryKey: queryKeys.notifications.all,
    queryFn: getNotifications,
    staleTime: STALE_TIMES.notifications,
  });

  useEffect(() => {
    if (query.data) {
      setUnreadCount(countUnread(query.data));
    }
  }, [query.data, setUnreadCount]);

  const filtered = query.data?.filter((n) => {
    if (filter === 'all') return true;
    if (filter === 'unread') return !n.read;
    return n.type === filter;
  });

  return { ...query, notifications: filtered ?? [] };
}

export function useMarkNotificationAsRead() {
  const queryClient = useQueryClient();
  const decrementUnreadCount = useNotificationStore((s) => s.decrementUnreadCount);

  return useMutation({
    mutationFn: (id: string) => markNotificationAsRead(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.notifications.all });
      const previous = queryClient.getQueryData<NotificationItem[]>(queryKeys.notifications.all);

      queryClient.setQueryData<NotificationItem[]>(queryKeys.notifications.all, (old) =>
        old?.map((n) => (n.id === id ? { ...n, read: true } : n))
      );

      const wasUnread = previous?.find((n) => n.id === id && !n.read);
      if (wasUnread) {
        decrementUnreadCount();
      }

      return { previous };
    },
    onError: (_err, id, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKeys.notifications.all, context.previous);
        const wasUnread = context.previous.find((n) => n.id === id && !n.read);
        if (wasUnread) {
          useNotificationStore.getState().setUnreadCount(countUnread(context.previous));
        }
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all });
    },
  });
}

export function useMarkAllNotificationsAsRead() {
  const queryClient = useQueryClient();
  const clearUnreadCount = useNotificationStore((s) => s.clearUnreadCount);

  return useMutation({
    mutationFn: markAllNotificationsAsRead,
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: queryKeys.notifications.all });
      const previous = queryClient.getQueryData<NotificationItem[]>(queryKeys.notifications.all);

      queryClient.setQueryData<NotificationItem[]>(queryKeys.notifications.all, (old) =>
        old?.map((n) => ({ ...n, read: true }))
      );

      clearUnreadCount();

      return { previous };
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKeys.notifications.all, context.previous);
        useNotificationStore
          .getState()
          .setUnreadCount(countUnread(context.previous));
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all });
    },
  });
}
