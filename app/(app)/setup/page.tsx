import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import WorkingSetup from '@/components/setup/working-setup';

export default async function SetupPage() {
  const { userId } = await auth();
  if (!userId) redirect('/login');

  return (
    <div className="min-h-screen bg-gray-50">
      <WorkingSetup />
    </div>
  );
}