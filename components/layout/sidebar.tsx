'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { useUser, useClerk } from '@clerk/nextjs';
import { useNotificationStore } from '@/stores/use-notification-store';
import { usePreferencesStore } from '@/stores/use-preferences-store';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Users,
  TrendingUp,
  Search,
  ShieldAlert,
  UserCheck,
  Fish,
  Bot,
  FlaskConical,
  FileText,
  BarChart3,
  Briefcase,
  Bell,
  Settings,
  ChevronRight,
  ChevronDown,
  LogOut,
  Command,
  FishSymbol,
} from 'lucide-react';

const navItems = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  {
    label: 'Competitors',
    href: '/competitors',
    icon: Users,
    children: [
      { label: 'Explorer', href: '/competitors/explorer' },
      { label: 'Company Details', href: '/competitors/demo' },
    ],
  },
  { label: 'Market Intelligence', href: '/market-intelligence', icon: TrendingUp },
  { label: 'Trend Explorer', href: '/trend-explorer', icon: Search },
  { label: 'Opportunity Discovery', href: '/opportunity-discovery', icon: Briefcase },
  { label: 'Threat Center', href: '/threat-center', icon: ShieldAlert },
  { label: 'Customer Intelligence', href: '/customer-intelligence', icon: UserCheck },
  {
    label: 'Funding Intelligence',
    href: '/funding-intelligence',
    icon: FishSymbol,
    children: [
      { label: 'Investor Details', href: '/funding-intelligence/investor' },
    ],
  },
  { label: 'AI Copilot', href: '/ai-copilot', icon: Bot },
  { label: 'Strategy Simulator', href: '/strategy-simulator', icon: FlaskConical },
  { label: 'Executive Briefings', href: '/executive-briefings', icon: FileText },
  { label: 'Reports', href: '/reports', icon: BarChart3 },
  { label: 'Company Workspace', href: '/company-workspace', icon: Briefcase },
  { label: 'System Dashboard', href: '/system-dashboard', icon: FlaskConical },
];

const bottomNavItems = [
  { label: 'Notifications', href: '/notifications', icon: Bell },
  { label: 'Settings', href: '/settings/profile', icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { user: clerkUser } = useUser();
  const { signOut } = useClerk();
  const user = clerkUser ? { name: clerkUser.fullName ?? clerkUser.username ?? 'User', email: clerkUser.primaryEmailAddress?.emailAddress ?? '' } : null;
  const unreadCount = useNotificationStore((s) => s.unreadCount);
  const collapsed = usePreferencesStore((s) => s.sidebarCollapsed);
  const toggleSidebarCollapsed = usePreferencesStore((s) => s.toggleSidebarCollapsed);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const toggleExpand = (label: string) => {
    setExpanded((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + '/');

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 h-screen bg-ink-100 border-r border-ink-200 flex flex-col transition-all duration-200 z-40',
        collapsed ? 'w-[72px]' : 'w-[240px]'
      )}
    >
      {/* Logo */}
      <div className="h-14 flex items-center px-4 border-b border-ink-200">
        <Link href="/dashboard" className="flex items-center gap-2.5">
          <div className="w-7 h-7 bg-blue-500 rounded-card flex items-center justify-center flex-shrink-0">
            <FishSymbol className="w-4 h-4 text-white" />
          </div>
          {!collapsed && (
            <span className="font-sans font-semibold text-sm text-ink-800">Blue Ocean</span>
          )}
        </Link>
      </div>

      {/* Search */}
      <div className="px-3 py-3">
        <button
          onClick={() => window.location.href = '/search'}
          className={cn(
            'w-full flex items-center gap-2 px-3 py-2 rounded-card text-sm text-ink-400 bg-ink-50 border border-ink-200 hover:border-ink-300 transition-colors',
            collapsed && 'justify-center px-2'
          )}
        >
          <Search className="w-3.5 h-3.5 flex-shrink-0" />
          {!collapsed && (
            <>
              <span className="flex-1 text-left">Search</span>
              <kbd className="text-xs font-mono text-ink-400 bg-ink-100 px-1.5 py-0.5 rounded">
                ⌘K
              </kbd>
            </>
          )}
        </button>
      </div>

      {/* Main Nav */}
      <nav className="flex-1 overflow-y-auto px-2 space-y-0.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          const hasChildren = item.children && item.children.length > 0;
          const isExpanded = expanded[item.label];

          return (
            <div key={item.label}>
              <Link
                href={hasChildren ? '#' : item.href}
                onClick={(e) => {
                  if (hasChildren) {
                    e.preventDefault();
                    toggleExpand(item.label);
                  }
                }}
                className={cn(
                  'flex items-center gap-3 px-3 py-2 rounded-card text-sm transition-colors',
                  active
                    ? 'text-blue-500 bg-periwinkle/5 border-l-2 border-periwinkle'
                    : 'text-ink-500 hover:text-ink-700 hover:bg-ink-200/50',
                  collapsed && 'justify-center px-2'
                )}
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                {!collapsed && (
                  <>
                    <span className="flex-1 truncate">{item.label}</span>
                    {hasChildren && (
                      isExpanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />
                    )}
                  </>
                )}
              </Link>
              {hasChildren && isExpanded && !collapsed && (
                <div className="ml-7 mt-0.5 space-y-0.5">
                  {item.children.map((child) => (
                    <Link
                      key={child.href}
                      href={child.href}
                      className={cn(
                        'block px-3 py-1.5 rounded-card text-sm transition-colors',
                        pathname === child.href
                          ? 'text-periwinkle bg-periwinkle/5'
                          : 'text-ink-500 hover:text-ink-700 hover:bg-ink-200/50'
                      )}
                    >
                      {child.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Bottom Nav */}
      <div className="px-2 pb-2 space-y-0.5 border-t border-ink-200 pt-2">
        {bottomNavItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.label}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2 rounded-card text-sm transition-colors',
                active
                  ? 'text-periwinkle bg-periwinkle/5 border-l-2 border-periwinkle'
                  : 'text-ink-500 hover:text-ink-700 hover:bg-ink-200/50',
                collapsed && 'justify-center px-2'
              )}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {!collapsed && <span className="flex-1">{item.label}</span>}
              {!collapsed && item.href === '/notifications' && unreadCount > 0 && (
                <span className="mono-stat text-xs bg-periwinkle/10 text-periwinkle px-1.5 py-0.5 rounded">
                  {unreadCount}
                </span>
              )}
            </Link>
          );
        })}

        <button
          onClick={() => signOut()}
          className={cn(
            'w-full flex items-center gap-3 px-3 py-2 rounded-card text-sm text-ink-500 hover:text-coral hover:bg-coral/5 transition-colors',
            collapsed && 'justify-center px-2'
          )}
        >
          <LogOut className="w-4 h-4 flex-shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>

        {/* User */}
        {!collapsed && user && (
          <div className="flex items-center gap-2.5 px-3 py-2 mt-1">
            <div className="w-7 h-7 rounded-full bg-periwinkle/10 flex items-center justify-center">
              <span className="text-xs font-medium text-periwinkle">{user.name[0]}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-ink-700 truncate">{user.name}</p>
              <p className="text-xs text-ink-400 truncate">{user.email}</p>
            </div>
          </div>
        )}
      </div>

      {/* Collapse toggle */}
      <button
        onClick={toggleSidebarCollapsed}
        className="h-8 flex items-center justify-center border-t border-ink-200 text-ink-400 hover:text-ink-600 transition-colors"
      >
        <ChevronRight className={cn('w-4 h-4 transition-transform', !collapsed && 'rotate-180')} />
      </button>
    </aside>
  );
}
