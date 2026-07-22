"use server";

import type { NotificationItem } from '@/types';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const notificationIdSchema = z.string().min(1, 'Notification ID is required');

export async function getNotifications(): Promise<NotificationItem[]> {
  if (!prisma) {
    return [];
  }
  
  const notifs = await prisma.notification.findMany({
    orderBy: { createdAt: 'desc' },
  });

  return notifs.map(n => ({
    id: n.id,
    type: n.type.toLowerCase() as NotificationItem['type'],
    message: n.message,
    timestamp: n.createdAt,
    read: n.read,
  }));
}

export async function markNotificationAsRead(id: string): Promise<NotificationItem> {
  if (!prisma) {
    throw new Error('Database not available');
  }
  
  // Validate input
  const validatedId = notificationIdSchema.parse(id);

  const updated = await prisma.notification.update({
    where: { id: validatedId },
    data: { read: true }
  });

  return {
    id: updated.id,
    type: updated.type.toLowerCase() as NotificationItem['type'],
    message: updated.message,
    timestamp: updated.createdAt,
    read: updated.read,
  };
}

export async function markAllNotificationsAsRead(): Promise<NotificationItem[]> {
  if (!prisma) {
    return [];
  }
  
  await prisma.notification.updateMany({
    where: { read: false },
    data: { read: true }
  });

  const notifs = await prisma.notification.findMany({
    orderBy: { createdAt: 'desc' },
  });

  return notifs.map(n => ({
    id: n.id,
    type: n.type.toLowerCase() as NotificationItem['type'],
    message: n.message,
    timestamp: n.createdAt,
    read: n.read,
  }));
}
