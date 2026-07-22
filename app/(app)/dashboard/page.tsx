import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import WorkingRealDashboard from '@/components/dashboard/working-real-dashboard';

export default async function DashboardPage() {
  const { userId } = await auth();
  if (!userId) redirect('/login');

  return <WorkingRealDashboard />;
}