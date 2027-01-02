'use client';

import { usePathname } from 'next/navigation';
import TopNav from './TopNav';
import BottomNav from './BottomNav';
import SideNav from './SideNav';
import RoleGuard from './RoleGuard';
import { AnalyticsProvider } from '@arteve/shared/analytics/provider';
import { ToastViewport } from '@arteve/ui/components';

// Routes that render their own page-level chrome and skip the mobile TopNav.
function isHeaderlessRoute(pathname: string): boolean {
  if (pathname.endsWith('/chat') && pathname !== '/chat') return true;
  if (pathname.startsWith('/chat/') && pathname !== '/chat') return true;
  return (
    pathname === '/bits' ||
    pathname === '/post' ||
    pathname === '/post/new' ||
    pathname === '/bits/new' ||
    pathname === '/find'
  );
}

export default function ClientShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() ?? '';
  const isPublicPage = ['/welcome', '/login', '/reset-password', '/terms', '/privacy', '/auth'].includes(pathname)
    || pathname.startsWith('/auth/');
  const isChatPage =
    pathname.endsWith('/chat') || (pathname.includes('/chat/') && pathname !== '/chat');
  const headerless = isHeaderlessRoute(pathname);

  // Mobile top padding only when TopNav is shown
  const topPad = !isPublicPage && !headerless ? 'pt-14 md:pt-0' : '';
  const bottomPad = !isPublicPage && !isChatPage ? 'pb-24 md:pb-8' : '';

  return (
    <AnalyticsProvider>
    <div className="min-h-screen w-full flex bg-surface-muted">
      {/* Enforce single-role accounts (musician app) */}
      {!isPublicPage && <RoleGuard />}

      {/* SideNav — desktop */}
      {!isPublicPage && <SideNav />}

      <div className={`flex-1 min-w-0 w-full ${!isPublicPage ? 'md:ml-64' : ''}`}>
        {/* TopNav — mobile only */}
        {!isPublicPage && <TopNav />}

        <div className={`${topPad} ${bottomPad}`}>{children}</div>
      </div>

      {/* BottomNav — mobile only */}
      {!isPublicPage && <BottomNav />}

      {/* Global toast surface */}
      <ToastViewport />
    </div>
    </AnalyticsProvider>
  );
}
