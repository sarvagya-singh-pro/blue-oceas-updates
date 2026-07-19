'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { ChevronRight } from 'lucide-react';

function getPageTitle(pathname: string): string {
  const titles: Record<string, string> = {
    '/dashboard': 'Dashboard',
    '/competitors/explorer': 'Competitor Explorer',
    '/competitors': 'Competitors',
    '/market-intelligence': 'Market Intelligence',
    '/trend-explorer': 'Trend Explorer',
    '/opportunity-discovery': 'Opportunity Discovery',
    '/threat-center': 'Threat Center',
    '/customer-intelligence': 'Customer Intelligence',
    '/funding-intelligence': 'Funding Intelligence',
    '/ai-copilot': 'AI Copilot',
    '/strategy-simulator': 'Strategy Simulator',
    '/executive-briefings': 'Executive Briefings',
    '/reports': 'Reports',
    '/company-workspace': 'Company Workspace',
    '/notifications': 'Notifications',
    '/search': 'Search',
    '/settings/profile': 'Profile Settings',
    '/settings/organization': 'Organization Settings',
    '/settings/notifications': 'Notification Preferences',
    '/settings/integrations': 'Integrations',
    '/settings/billing': 'Billing',
    '/settings/security': 'Security',
  };
  return titles[pathname] || 'Blue Ocean';
}

function getBreadcrumbs(pathname: string) {
  const parts = pathname.split('/').filter(Boolean);
  if (parts.length <= 1) return null;

  return parts.map((part, i) => {
    const href = '/' + parts.slice(0, i + 1).join('/');
    const label = part.charAt(0).toUpperCase() + part.slice(1).replace(/-/g, ' ');
    return { href, label, isLast: i === parts.length - 1 };
  });
}

interface AppHeaderProps {
  action?: React.ReactNode;
}

export default function AppHeader({ action }: AppHeaderProps) {
  const pathname = usePathname();
  const breadcrumbs = getBreadcrumbs(pathname);
  const title = getPageTitle(pathname);

  return (
    <header className="h-14 flex items-center justify-between px-6 border-b border-ink-200 bg-paper">
      <div>
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav className="flex items-center gap-1 text-xs font-mono text-ink-400 mb-0.5">
            <Link href="/dashboard" className="hover:text-ink-600 uppercase tracking-wider">
              Blue Ocean
            </Link>
            {breadcrumbs.map((crumb) => (
              <span key={crumb.href} className="flex items-center gap-1">
                <ChevronRight className="w-3 h-3" />
                {crumb.isLast ? (
                  <span className="text-ink-500">{crumb.label}</span>
                ) : (
                  <Link href={crumb.href} className="hover:text-ink-600">
                    {crumb.label}
                  </Link>
                )}
              </span>
            ))}
          </nav>
        )}
        <h1 className="font-sans text-xl font-semibold text-ink-900">{title}</h1>
      </div>
      {action && <div>{action}</div>}
    </header>
  );
}
