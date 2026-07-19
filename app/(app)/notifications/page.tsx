import { verifySession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import NotificationsContent from '@/components/notifications/notifications-content';

export default async function NotificationsPage() {
  const session = await verifySession();
  if (!session) redirect('/login');

  return <NotificationsContent />;
}
