'use client';

import Link from 'next/link';
import { AlertTriangle, ArrowLeft, Building2, CalendarClock, Check, ChevronRight, Clock3, FileText, Info, MessageCircle, Scale, ShieldCheck, TriangleAlert } from 'lucide-react';
import { AppShell, useBalancePrivacy } from '@/components/AppShell';
import { ConfidenceLabel, InstitutionMark, StatusChip } from '@/components/ui';
import { cashPosition, currency, obligations } from '@/data/mock';

const rent = obligations.find((item) => item.id === 'rent-august')!;

function RentDetail() {
  const { hidden } = useBalancePrivacy();
  const levels = [
    { label: 'Protected', detail: 'Paid or fully funded', risk: 'protected' as const, icon: ShieldCheck },
    { label: 'Flexible', detail: 'Written arrangement', risk: 'flexible' as const, icon: Clock3 },
    { label: 'Cost', detail: 'Late fee possible', risk: 'cost' as const, icon: CalendarClock },
    { label: 'Material', detail: 'Formal notice risk', risk: 'material' as const, icon: AlertTriangle },
    { label: 'Severe', detail: 'Filing may follow', risk: 'severe' as const, icon: TriangleAlert },
    { label: 'Underway', detail: 'Legal process active', risk: 'underway' as const, icon: Scale }
  ];

  return (
    <div className="page-stack obligation-detail-page">
      <Link href="/obligations/" className="back-link"><ArrowLeft size={17} /> Back to obligations</Link>

      <section className="card obligation-hero">
        <InstitutionMark name="Building management" tone="green" size="large" />
        <div className="obligation-hero-copy"><span className="eyebrow">Housing obligation</span><h1>{rent.name}</h1><p>{rent.account}</p></div>
        <div className="obligation-hero-amount"><strong>{currency(rent.amount, 'USD', hidden)}</strong><StatusChip risk="severe" label="Due August 1" /></div>
      </section>

      <section className="detail-grid">
        <div className="detail-main">
          <div className="card funding-status-card">
            <div className="card-heading-row"><div><span className="eyebrow">Funding status</span><h2>Payment is funded, reserve is not</h2></div><StatusChip risk="material" /></div>
            <div className="funding-comparison">
              <div><span>Projected checking before payment</span><strong>{currency(2047.56, 'USD', hidden)}</strong></div>
              <div className="minus-symbol">−</div>
              <div><span>Rent</span><strong>{currency(rent.amount, 'USD', hidden)}</strong></div>
              <div className="equals-symbol">=</div>
              <div><span>Projected after rent</span><strong>{currency(560.06, 'USD', hidden)}</strong></div>
            </div>
            <p className="inline-note"><Info size={16} /> Rent can clear while preserving $560.06. The separate $250 parking obligation due the same day would then bring checking to $310.06, below your $500 reserve.</p>
          </div>

          <div className="card consequence-card">
            <div className="card-heading-row"><div><span className="eyebrow">Consequence overview</span><h2>What happens if rent is delayed</h2></div><ConfidenceLabel>General Chicago profile</ConfidenceLabel></div>
            <div className="risk-ladder">
              {levels.map((level, index) => {
                const Icon = level.icon;
                return (
                  <div className={`risk-step risk-${level.risk} ${index <= 3 ? 'reachable' : ''}`} key={level.label}>
                    <span><Icon size={18} /></span><strong>{level.label}</strong><small>{level.detail}</small>
                  </div>
                );
              })}
            </div>
            <div className="current-consequence risk-material">
              <AlertTriangle size={22} />
              <div><span>Current modeled concern</span><strong>If the payment is not made, fees and a formal nonpayment notice may follow. Exact timing depends on the lease and current landlord action.</strong></div>
            </div>
          </div>

          <div className="card consequence-timeline-card">
            <div className="card-heading-row"><div><span className="eyebrow">Illustrative timeline</span><h2>Potential escalation</h2></div><StatusChip risk="flexible" label="Not a legal prediction" /></div>
            <div className="consequence-timeline">
              <div className="timeline-item completed"><span className="timeline-dot" /><div><strong>August 1</strong><h3>Rent due</h3><p>Pay by the contractual due date to remain protected.</p></div></div>
              <div className="timeline-item"><span className="timeline-dot" /><div><strong>After due date</strong><h3>Late fee or landlord contact</h3><p>The lease and applicable rules determine whether and when a fee applies.</p></div></div>
              <div className="timeline-item"><span className="timeline-dot" /><div><strong>If unresolved</strong><h3>Formal nonpayment notice</h3><p>A notice may establish a deadline to cure before a court case can proceed.</p></div></div>
              <div className="timeline-item"><span className="timeline-dot" /><div><strong>After notice period</strong><h3>Eviction filing risk</h3><p>The landlord may seek court action if the balance remains unresolved.</p></div></div>
            </div>
          </div>
        </div>

        <aside className="detail-side">
          <div className="card obligation-facts-card">
            <span className="eyebrow">Payment facts</span>
            <dl>
              <div><dt>Due date</dt><dd>August 1, 2026</dd></div>
              <div><dt>Payment source</dt><dd>Chase •••• 3421</dd></div>
              <div><dt>Autopay</dt><dd>Not configured</dd></div>
              <div><dt>Data source</dt><dd>Manual obligation</dd></div>
              <div><dt>Last confirmed</dt><dd>July 15, 2026</dd></div>
            </dl>
          </div>

          <div className="card option-list-card">
            <span className="eyebrow">Available actions</span>
            <h2>Compare your options</h2>
            <Link href="/plan/" className="option-link"><span className="risk-protected"><Check size={17} /></span><div><strong>Pay in full</strong><small>Best housing outcome</small></div><ChevronRight size={17} /></Link>
            <button className="option-link"><span className="risk-flexible"><MessageCircle size={17} /></span><div><strong>Record an arrangement</strong><small>Add a written extension</small></div><ChevronRight size={17} /></button>
            <Link href="/forecast/" className="option-link"><span className="risk-material"><Clock3 size={17} /></span><div><strong>Delay payment</strong><small>Review the modeled consequence</small></div><ChevronRight size={17} /></Link>
          </div>

          <div className="card document-card">
            <FileText size={21} />
            <div><h2>Lease not uploaded</h2><p>Adding the lease later will allow contract-specific fees, dates, and notice rules.</p></div>
            <button className="button button-secondary">Add document later</button>
          </div>
        </aside>
      </section>
    </div>
  );
}

export default function RentObligationPage() {
  return <AppShell><RentDetail /></AppShell>;
}
