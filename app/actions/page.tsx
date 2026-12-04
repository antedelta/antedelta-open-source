'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { Bell, CheckCircle2, ChevronRight, Clock3, Filter, Gauge, RefreshCw, Search, ShieldAlert } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { PageHeader, SecondaryButton, StatusChip } from '@/components/ui';
import { alerts, type RiskLevel } from '@/data/mock';

type FilterKey = 'all' | 'critical' | 'upcoming' | 'connection';

export default function ActionsPage() {
  const [filter, setFilter] = useState<FilterKey>('all');
  const [resolved, setResolved] = useState<string[]>([]);

  const shown = useMemo(() => alerts.filter((item) => {
    if (resolved.includes(item.id)) return false;
    if (filter === 'all') return true;
    if (filter === 'critical') return item.risk === 'severe' || item.risk === 'material';
    if (filter === 'connection') return item.id === 'sg-stale';
    return item.id !== 'sg-stale';
  }), [filter, resolved]);

  const iconFor = (id: string) => {
    if (id === 'cash-shortage') return Gauge;
    if (id === 'sg-stale') return RefreshCw;
    if (id === 'utilization') return ShieldAlert;
    return Bell;
  };

  return (
    <AppShell>
      <div className="page-stack">
        <PageHeader title="Action Center" description="Prioritized risks, upcoming decisions, and data that needs confirmation.">
          <SecondaryButton><Filter size={17} /> Configure ranking</SecondaryButton>
        </PageHeader>

        <div className="filter-bar card">
          <div className="segmented-control" aria-label="Action filters">
            {[
              ['all', 'All'],
              ['critical', 'High priority'],
              ['upcoming', 'Upcoming'],
              ['connection', 'Connections']
            ].map(([key, label]) => (
              <button key={key} className={filter === key ? 'active' : ''} onClick={() => setFilter(key as FilterKey)}>{label}</button>
            ))}
          </div>
          <label className="search-field compact-search"><Search size={17} /><input placeholder="Search actions" /></label>
        </div>

        <div className="action-page-grid">
          <section className="action-page-list">
            {shown.map((alert, index) => {
              const Icon = iconFor(alert.id);
              return (
                <article key={alert.id} className={`card detailed-action risk-edge-${alert.risk}`}>
                  <div className="detailed-action-top">
                    <span className={`action-icon risk-${alert.risk}`}><Icon size={21} /></span>
                    <div className="detailed-action-copy">
                      <div className="detailed-action-title-row">
                        <div>
                          <span className="eyebrow">Priority {index + 1}</span>
                          <h2>{alert.title}</h2>
                        </div>
                        <StatusChip risk={alert.risk} />
                      </div>
                      <p>{alert.summary}</p>
                    </div>
                  </div>
                  <div className="action-facts">
                    <div><span>Next milestone</span><strong>{alert.dateLabel}</strong></div>
                    <div><span>Consequence</span><strong>{alert.risk === 'material' ? 'Contract or cash risk' : alert.risk === 'cost' ? 'Additional cost' : 'Forecast uncertainty'}</strong></div>
                    <div><span>Data confidence</span><strong>{alert.id === 'sg-stale' ? 'Medium' : 'High'}</strong></div>
                  </div>
                  <div className="detailed-action-footer">
                    <Link href={alert.route} className="button button-primary">Review action <ChevronRight size={16} /></Link>
                    <button className="button button-secondary" onClick={() => setResolved((items) => [...items, alert.id])}><Clock3 size={16} /> Snooze in prototype</button>
                  </div>
                </article>
              );
            })}
            {shown.length === 0 && (
              <div className="card empty-state">
                <CheckCircle2 size={32} />
                <h2>No actions in this view</h2>
                <p>All matching items have been resolved or temporarily snoozed.</p>
                <button className="button button-secondary" onClick={() => setResolved([])}>Restore prototype actions</button>
              </div>
            )}
          </section>

          <aside className="card ranking-explainer">
            <span className="eyebrow">How ranking works</span>
            <h2>What appears first</h2>
            <ol>
              <li><strong>Essential impact</strong><span>Housing, transportation, insurance, and cash shortfalls.</span></li>
              <li><strong>Time remaining</strong><span>Overdue and near-term events rise first.</span></li>
              <li><strong>Difficulty to reverse</strong><span>Severe outcomes receive more weight.</span></li>
              <li><strong>Data confidence</strong><span>Uncertain information is visible but labeled.</span></li>
            </ol>
            <div className="prototype-disclaimer">This prototype uses fictional financial data and simplified consequence descriptions.</div>
          </aside>
        </div>
      </div>
    </AppShell>
  );
}
