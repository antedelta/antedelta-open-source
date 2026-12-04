'use client';

import Link from 'next/link';
import {
  ArrowRight,
  CalendarClock,
  CarFront,
  CreditCard,
  House,
  Music2,
  ParkingCircle,
  Shield,
  WalletCards
} from 'lucide-react';
import { AppShell, useBalancePrivacy } from '@/components/AppShell';
import { InstitutionMark, PageHeader, StatusChip } from '@/components/ui';
import { currency, obligations } from '@/data/mock';

const typeLabels = {
  rent: 'Housing',
  parking: 'Parking',
  loan: 'Secured loan',
  card: 'Card payment',
  subscription: 'Subscription',
  insurance: 'Insurance'
} as const;

function iconFor(type: (typeof obligations)[number]['type']) {
  if (type === 'rent') return House;
  if (type === 'parking') return ParkingCircle;
  if (type === 'loan') return CarFront;
  if (type === 'card') return CreditCard;
  if (type === 'subscription') return Music2;
  if (type === 'insurance') return Shield;
  return WalletCards;
}

function routeFor(id: string) {
  if (id === 'rent-august') return '/obligations/rent/';
  if (id.includes('amex') || id.includes('chase') || id.includes('lendbuzz')) return '/plan/';
  return '/forecast/';
}

function ObligationsContent() {
  const { hidden } = useBalancePrivacy();
  const total = obligations.reduce((sum, obligation) => sum + obligation.amount, 0);
  const essential = obligations.filter((obligation) => ['rent', 'loan', 'insurance'].includes(obligation.type));
  const essentialTotal = essential.reduce((sum, obligation) => sum + obligation.amount, 0);

  return (
    <div className="page-stack obligations-overview-page">
      <PageHeader
        title="Obligations"
        description="Every known payment, separated by contract and consequence, with a clear path into the forecast or payment plan."
      >
        <Link href="/plan/" className="button button-primary">Plan all payments <ArrowRight size={16} /></Link>
      </PageHeader>

      <section className="card obligations-summary-card">
        <div>
          <span className="eyebrow">Next 30 days</span>
          <strong>{currency(total, 'USD', hidden)}</strong>
          <small>{obligations.length} separate obligations</small>
        </div>
        <div>
          <span>Essential obligations</span>
          <strong>{currency(essentialTotal, 'USD', hidden)}</strong>
          <small>Rent, secured loan, and insurance</small>
        </div>
        <div>
          <span>Next due</span>
          <strong>July 18</strong>
          <small>Amex statement</small>
        </div>
      </section>

      <section className="card obligations-directory-card">
        <div className="card-heading-row">
          <div><span className="eyebrow">Payment directory</span><h2>Upcoming obligations</h2></div>
          <CalendarClock size={20} className="brand-icon" />
        </div>
        <div className="obligations-directory-list">
          {obligations.map((obligation) => {
            const Icon = iconFor(obligation.type);
            return (
              <Link href={routeFor(obligation.id)} className="obligation-directory-row" key={obligation.id}>
                <span className="obligation-type-icon"><Icon size={18} /></span>
                <InstitutionMark name={obligation.institution ?? obligation.name} tone={obligation.risk === 'severe' ? 'red' : 'blue'} size="small" />
                <span className="obligation-directory-copy">
                  <strong>{obligation.name}</strong>
                  <small>{typeLabels[obligation.type]} · {obligation.account}</small>
                </span>
                <span className="obligation-directory-date">
                  <strong>{new Date(`${obligation.date}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })}</strong>
                  <small>{obligation.status}</small>
                </span>
                <span className="obligation-directory-value">
                  <strong>{currency(obligation.amount, 'USD', hidden)}</strong>
                  <StatusChip risk={obligation.risk} small />
                </span>
                <ArrowRight size={16} />
              </Link>
            );
          })}
        </div>
      </section>

      <section className="card obligation-separation-note">
        <ParkingCircle size={19} />
        <div>
          <strong>Rent and parking are now separate obligations.</strong>
          <p>They may share a due date and payment account, but their consequences are different, so Ante Delta models and prioritizes them independently.</p>
        </div>
      </section>
    </div>
  );
}

export default function ObligationsPage() {
  return <AppShell><ObligationsContent /></AppShell>;
}
