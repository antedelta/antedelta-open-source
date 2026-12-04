'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Activity,
  Bell,
  BookOpenCheck,
  ChevronDown,
  CircleHelp,
  Database,
  Eye,
  EyeOff,
  FileChartColumn,
  Home,
  LogOut,
  Menu,
  PanelLeftClose,
  Settings,
  ShieldCheck,
  Sparkles,
  Telescope,
  WalletCards,
  WandSparkles
} from 'lucide-react';
import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { ModelProvider } from '@/components/ModelContext';
import { BrandLockup, BrandMark } from '@/components/BrandLogo';
import { BrandReveal } from '@/components/BrandReveal';

const BalanceContext = createContext({ hidden: false, toggle: () => {} });

export function useBalancePrivacy() {
  return useContext(BalanceContext);
}

const primaryNav = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/forecast/', label: 'Forecast', icon: Telescope, aliases: ['/cash-flow/'] },
  { href: '/plan/', label: 'Plan', icon: WandSparkles, aliases: ['/planner/'] },
  { href: '/data/', label: 'Data', icon: Database, aliases: ['/accounts/'] },
  { href: '/obligations/', label: 'Obligations', icon: WalletCards },
  { href: '/activity/', label: 'Activity', icon: Activity, aliases: ['/actions/'] },
  { href: '/reports/', label: 'Reports', icon: FileChartColumn }
];

const mobileNav = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/forecast/', label: 'Forecast', icon: Telescope, aliases: ['/cash-flow/'] },
  { href: '/plan/', label: 'Plan', icon: WandSparkles, aliases: ['/planner/'] },
  { href: '/data/', label: 'Data', icon: Database, aliases: ['/accounts/'] },
  { href: '/more/', label: 'More', icon: Menu }
];

function pathMatches(pathname: string, href: string, aliases: string[] = []) {
  if (href === '/') return pathname === '/';
  return [href, ...aliases].some((candidate) => pathname.startsWith(candidate.replace(/\/$/, '')));
}

function ShellContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [hidden, setHidden] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const value = useMemo(() => ({ hidden, toggle: () => setHidden((current) => !current) }), [hidden]);

  useEffect(() => {
    const close = (event: PointerEvent) => {
      if (!profileRef.current?.contains(event.target as Node)) setProfileOpen(false);
    };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, []);

  return (
    <BalanceContext.Provider value={value}>
      <BrandReveal />
      <div className="app-shell">
        <aside className="sidebar" aria-label="Primary navigation">
          <div className="brand-block">
            <Link href="/" className="wordmark" aria-label="Ante Delta home">
              <span className="brand-full"><BrandLockup markSize={27} /></span>
              <span className="brand-compact"><BrandMark size={27} /></span>
            </Link>
            <button className="icon-button compact-only" aria-label="Collapse sidebar">
              <PanelLeftClose size={18} />
            </button>
          </div>

          <nav className="sidebar-nav">
            {primaryNav.map(({ href, label, icon: Icon, aliases }) => (
              <Link key={href} href={href} className={`nav-link ${pathMatches(pathname, href, aliases) ? 'active' : ''}`}>
                <Icon size={20} strokeWidth={1.8} />
                <span>{label}</span>
              </Link>
            ))}
          </nav>

          <div className="sidebar-footer">
            <Link href="/more/" className="nav-link">
              <BookOpenCheck size={20} strokeWidth={1.8} />
              <span>Model & tools</span>
            </Link>
            <button className="nav-link nav-button">
              <CircleHelp size={20} strokeWidth={1.8} />
              <span>Help</span>
            </button>
            <div className="prototype-note">
              <Sparkles size={18} />
              <div>
                <strong>Version 1.1</strong>
                <span>Fictional data model</span>
              </div>
            </div>
          </div>
        </aside>

        <div className="app-column">
          <header className="topbar">
            <div className="mobile-brand">
              <Link href="/" className="wordmark" aria-label="Ante Delta home">
                <BrandMark size={27} />
              </Link>
            </div>
            <div className="topbar-spacer" />
            <button className="privacy-button" onClick={() => setHidden((current) => !current)} aria-label={hidden ? 'Show balances' : 'Hide balances'}>
              {hidden ? <Eye size={18} /> : <EyeOff size={18} />}
              <span>{hidden ? 'Show balances' : 'Hide balances'}</span>
            </button>
            <Link href="/settings/notifications/" className="icon-button notification-button" aria-label="Notifications">
              <Bell size={19} />
              <span className="notification-dot" />
            </Link>
            <div className="profile-menu" ref={profileRef}>
              <button className="profile-button" aria-label="Open profile menu" aria-expanded={profileOpen} onClick={() => setProfileOpen((current) => !current)}>
                <span className="avatar">VP</span>
                <span className="profile-name">Victor</span>
                <ChevronDown size={15} />
              </button>
              {profileOpen && (
                <div className="profile-popover">
                  <div className="profile-popover-header">
                    <span className="avatar large">VP</span>
                    <div><strong>Victor Perrin</strong><span>Private workspace</span></div>
                  </div>
                  <Link href="/settings/" onClick={() => setProfileOpen(false)}><Settings size={17} /> Settings</Link>
                  <Link href="/settings/security/" onClick={() => setProfileOpen(false)}><ShieldCheck size={17} /> Security & privacy</Link>
                  <button><LogOut size={17} /> Sign out prototype</button>
                </div>
              )}
            </div>
          </header>

          <main className="main-content">{children}</main>
        </div>

        <nav className="mobile-nav" aria-label="Mobile navigation">
          {mobileNav.map(({ href, label, icon: Icon, aliases }) => (
            <Link key={href} href={href} className={`mobile-nav-link ${pathMatches(pathname, href, aliases) ? 'active' : ''}`}>
              <Icon size={21} strokeWidth={1.9} />
              <span>{label}</span>
              {label === 'More' && <span className="mobile-dot" />}
            </Link>
          ))}
        </nav>
      </div>
    </BalanceContext.Provider>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return <ModelProvider><ShellContent>{children}</ShellContent></ModelProvider>;
}
