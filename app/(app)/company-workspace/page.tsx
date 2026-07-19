import { verifySession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import CompanyWorkspaceContent from '@/components/company-workspace/company-workspace-content';

export default async function CompanyWorkspacePage() {
  const session = await verifySession();
  if (!session) redirect('/login');

  return <CompanyWorkspaceContent />;
}
