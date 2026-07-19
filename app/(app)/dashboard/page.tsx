import { verifySession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import DashboardContent from '@/components/dashboard/dashboard-content';

export default async function DashboardPage() {
  const session = await verifySession();
  if (!session) redirect('/login');

  return <DashboardContent />;
}
