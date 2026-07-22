import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import CompanyWorkspaceContent from '@/components/company-workspace/company-workspace-content';

export default async function CompanyWorkspacePage() {
  const { userId } = await auth();
  if (!userId) redirect('/login');

  return <CompanyWorkspaceContent />;
}
