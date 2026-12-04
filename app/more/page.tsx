'use client';

import Link from 'next/link';
import {
  Bell,
  BookOpenCheck,
  ChevronRight,
  CircleHelp,
  FileChartColumn,
  Gauge,
  ListChecks,
  LockKeyhole,
  Settings,
  ShieldCheck,
  Sparkles,
  Telescope,
  WalletCards
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { PageHeader, StatusChip } from '@/components/ui';

const groups = [
  {
    title: 'Model & analysis',
    items: [
      { href: '/model/', title: 'Forecast model', description: 'Inspect formulas, assumptions, confidence, and prediction factors.', icon: Telescope, meta: '91% confidence' },
      { href: '/reports/', title: 'Reports', description: 'Forecast accuracy, cash buffer history, utilization, and debt trajectory.', icon: FileChartColumn, meta: '4 reports' },
      { href: '/actions/', title: 'Action Center', description: 'Review payment, cash, utilization, and data-quality exceptions.', icon: ListChecks, meta: '4 actions' }
    ]
  },
  {
    title: 'Financial management',
    items: [
      { href: '/obligations/', title: 'Obligations & consequences', description: 'Required payments, severity, and consequence timelines.', icon: WalletCards, meta: '7 upcoming' },
      { href: '/forecast/', title: 'Forecast assumptions', description: 'Horizon, scenarios, everyday spending, and reimbursements.', icon: Gauge, meta: 'Smart horizon' },
      { href: '/settings/notifications/', title: 'Notifications', description: 'Payment reminders, cash alerts, and lock-screen privacy.', icon: Bell, meta: 'Balanced privacy' }
    ]
  },
  {
    title: 'Workspace',
    items: [
      { href: '/settings/', title: 'Settings', description: 'Base currency, reserve, display, and model preferences.', icon: Settings, meta: 'USD' },
      { href: '/settings/security/', title: 'Security & privacy', description: 'Devices, multifactor authentication, export, and deletion.', icon: LockKeyhole, meta: 'Private' },
      { href: '/more/', title: 'Help & methodology', description: 'Understand how Ante Delta forecasts and recommends decisions.', icon: CircleHelp, meta: 'Prototype guide' }
    ]
  }
];

export default function MorePage() {
  return (
    <AppShell>
      <div className="page-stack more-page">
        <PageHeader title="More" description="Model transparency, consequence tools, reports, and workspace controls." />
        <section className="card more-hero-card">
          <span className="more-hero-icon"><Sparkles size={23} /></span>
          <div><span className="eyebrow">Ante Delta 1.0</span><h2>A prediction and decision workspace</h2><p>Accounts provide inputs. Forecast and Plan turn those inputs into a forward-looking cash model.</p></div>
          <StatusChip risk="protected" label="Prototype healthy" />
        </section>
        <div className="more-groups">
          {groups.map((group) => (
            <section key={group.title}>
              <h2>{group.title}</h2>
              <div className="more-link-grid">
                {group.items.map(({ href, title, description, icon: Icon, meta }) => (
                  <Link href={href} className="card more-link-card" key={title}>
                    <span className="more-link-icon"><Icon size={20} /></span>
                    <span><strong>{title}</strong><small>{description}</small></span>
                    <span className="more-link-meta">{meta}</span>
                    <ChevronRight size={17} />
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
        <div className="card more-method-note"><BookOpenCheck size={19} /><div><strong>Model-first information architecture</strong><p>Every feature either supplies an input, changes an assumption, compares outcomes, or explains a recommendation.</p></div><ShieldCheck size={19} /></div>
      </div>
    </AppShell>
  );
}
