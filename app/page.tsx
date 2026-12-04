'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BellRing,
  CalendarClock,
  ChevronRight,
  CreditCard,
  Gauge,
  Info,
  Landmark,
  Plus,
  ShieldCheck,
  Sparkles,
  Wallet
} from 'lucide-react';
import { AppShell, useBalancePrivacy } from '@/components/AppShell';
import { CashForecastChart } from '@/components/CashForecastChart';
import { PlannedExpenseDialog } from '@/components/PlannedExpenseDialog';
import { usePlanningModel } from '@/components/ModelContext';
import { PageHeader, StatusChip } from '@/components/ui';
import { alerts, cashPosition, currency, monthly, obligations, utilization } from '@/data/mock';
import { buildForecast } from '@/lib/forecast';
import { accountLabel, projectedCardPaymentDate, getPlanningAccount } from '@/lib/planning';

function Dashboard() {
  const { hidden } = useBalancePrivacy();
  const { dailySpendingAverage, plannedExpenses } = usePlanningModel();
  const [showPlannedExpense, setShowPlannedExpense] = useState(false);
  const forecast = useMemo(() => buildForecast({ dailySpendingAverage, plannedExpenses }), [dailySpendingAverage, plannedExpenses]);
  const nextObligation = obligations[0];
  const expectedLow = forecast.lowest.expected;
  const primaryPlanned = plannedExpenses.find((expense) => expense.status === 'planned');
  const lowRisk = expectedLow.amount < 0 ? 'severe' : expectedLow.amount < forecast.reserve ? 'material' : 'protected';

  return (
    <div className="page-stack dashboard-page dashboard-v2 dashboard-v10">
      <PageHeader title="Good morning, Victor" description="See the future, change an assumption, and choose the plan that protects what matters.">
        <div className="dashboard-header-meta">
          <div className="mini-net-worth"><span>Net worth</span><strong>{currency(monthly.netWorth, 'USD', hidden)}</strong><small>+3.7% this month</small></div>
          <div className="date-pill"><CalendarClock size={16} /> July 15</div>
          <button type="button" className="button button-primary" onClick={() => setShowPlannedExpense(true)}><Plus size={17} /> Plan expense</button>
        </div>
      </PageHeader>

      <section className="executive-dashboard-grid">
        <div className="card dashboard-forecast-hero">
          <div className="forecast-hero-heading">
            <div>
              <span className="eyebrow">Forward model · {forecast.horizonLabel.split('·')[0].trim()}</span>
              <h2>What happens next</h2>
              <p>Income, obligations, planned expenses, reimbursements, and predicted everyday spending in one path.</p>
            </div>
            <Link href="/forecast/" className="forecast-open-link">Open workspace <ArrowRight size={17} /></Link>
          </div>

          <div className="forecast-hero-metrics">
            <div className="hero-primary-metric"><span>Safe to spend</span><strong>{currency(forecast.safeToSpend, 'USD', hidden)}</strong><small>Until the next confirmed salary</small></div>
            <div className="hero-secondary-metric"><span>Available cash</span><strong>{currency(cashPosition.checking, 'USD', hidden)}</strong><small>Across spendable checking accounts</small></div>
            <div className="hero-secondary-metric risk-metric"><span>Lowest projected</span><strong>{currency(expectedLow.amount, 'USD', hidden)}</strong><small>{expectedLow.date}</small></div>
          </div>

          <CashForecastChart compact interactive compare={false} data={forecast.points} markers={forecast.markers} hidden={hidden} />

          <div className="forecast-context-strip">
            <Link href="/plan/" className="forecast-context-item credit-context">
              <span className="context-icon"><CreditCard size={17} /></span>
              <div><span>Credit position</span><strong>{utilization.overall}% utilization</strong><small>{currency(56, 'USD', hidden)} to return below 9%</small></div>
              <StatusChip risk="cost" label="Above target" small />
            </Link>

            <Link href="/forecast/#everyday-spending" className="forecast-context-item spending-context">
              <span className="context-icon"><Sparkles size={17} /></span>
              <div><span>Everyday spending</span><strong>{currency(dailySpendingAverage, 'USD', hidden)} / day</strong><small>{dailySpendingAverage <= forecast.spendingGuidance.breakEvenDailyAverage ? 'Modeled path stays positive' : `Reduce toward ${currency(forecast.spendingGuidance.breakEvenDailyAverage, 'USD', hidden)}`}</small></div>
              <ChevronRight size={17} />
            </Link>

            <Link href="/plan/" className="forecast-context-item next-payment-context">
              <span className="context-icon"><Wallet size={17} /></span>
              <div><span>Next required payment</span><strong>{nextObligation.name}</strong><small>{currency(nextObligation.amount, 'USD', hidden)} · {nextObligation.dateLabel}</small></div>
              <ChevronRight size={17} />
            </Link>
          </div>
        </div>

        <aside className="dashboard-executive-side">
          <div className="card compact-action-center">
            <div className="card-heading-row compact"><div><span className="eyebrow">Exception management</span><h2>Action Center</h2></div><span className="action-count">{alerts.length}</span></div>
            <div className="compact-action-list">
              {alerts.slice(0, 3).map((alert) => (
                <Link href={alert.route.replace('/cash-flow/', '/forecast/').replace('/planner/', '/plan/').replace('/accounts/', '/data/')} key={alert.id} className="compact-action-row">
                  <span className={`compact-action-icon risk-${alert.risk}`}>{alert.id === 'cash-shortage' ? <Gauge size={17} /> : <BellRing size={17} />}</span>
                  <span><strong>{alert.title}</strong><small>{alert.dateLabel}</small></span><ChevronRight size={16} />
                </Link>
              ))}
            </div>
            <Link href="/activity/" className="action-center-cta">Review all actions <ArrowRight size={16} /></Link>
          </div>

          {primaryPlanned && (
            <div className="card planned-expense-home-card">
              <div className="confidence-title"><span className="confidence-icon"><Sparkles size={18} /></span><div><span className="eyebrow">Planned decision</span><h2>{primaryPlanned.name}</h2></div></div>
              <strong>{currency(primaryPlanned.amount, primaryPlanned.currency, hidden)}</strong>
              <p>{accountLabel(primaryPlanned.accountId)} · cash impact {projectedCardPaymentDate(primaryPlanned.purchaseDate, getPlanningAccount(primaryPlanned.accountId))}</p>
              <Link href="/plan/">Review impact <ChevronRight size={14} /></Link>
            </div>
          )}

          <div className={`card forecast-confidence-card risk-edge-${lowRisk}`}>
            <div className="confidence-title"><span className="confidence-icon"><ShieldCheck size={18} /></span><div><span className="eyebrow">Model status</span><h2>{forecast.forecastConfidence}% confidence</h2></div></div>
            <p>{forecast.events.length} modeled events, {plannedExpenses.length} planned expense, and a weekday spending model trained on {forecast.model.observations} observations.</p>
            <div className="confidence-meter" role="progressbar" aria-label="Forecast confidence" aria-valuemin={0} aria-valuemax={100} aria-valuenow={forecast.forecastConfidence}><span style={{ width: `${forecast.forecastConfidence}%` }} /></div>
            <div className="confidence-footer"><span><Landmark size={14} /> 6 accounts current</span><Link href="/model/">Inspect model <ChevronRight size={14} /></Link></div>
          </div>

          <div className="card executive-note-card"><Info size={17} /><p><strong>Executive view:</strong> the expected path reaches {currency(expectedLow.amount, 'USD', hidden)} on {expectedLow.date}. The Planner can rebalance payments and planned purchases before that point.</p></div>
        </aside>
      </section>

      <PlannedExpenseDialog open={showPlannedExpense} onClose={() => setShowPlannedExpense(false)} />
    </div>
  );
}

export default function HomePage() {
  return <AppShell><Dashboard /></AppShell>;
}
