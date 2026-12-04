'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  CalendarClock,
  ChevronRight,
  CircleDollarSign,
  CreditCard,
  Database,
  Landmark,
  Plus,
  RefreshCw,
  Repeat2,
  Search,
  Sparkles,
  WalletCards,
  X
} from 'lucide-react';
import { useBalancePrivacy } from '@/components/AppShell';
import { PlannedExpenseDialog } from '@/components/PlannedExpenseDialog';
import { usePlanningModel } from '@/components/ModelContext';
import { InstitutionMark, PageHeader, StatusChip } from '@/components/ui';
import { accounts, currency, obligations, timelineEvents } from '@/data/mock';
import { accountLabel, getPlanningAccount, projectedCardPaymentDate } from '@/lib/planning';
import { useEurUsdRate } from '@/hooks/useEurUsdRate';

type DataTab = 'accounts' | 'obligations' | 'income' | 'planned' | 'activity' | 'recurring';

const TABS: Array<{ id: DataTab; label: string; icon: typeof Database }> = [
  { id: 'accounts', label: 'Accounts', icon: Landmark },
  { id: 'obligations', label: 'Obligations', icon: WalletCards },
  { id: 'income', label: 'Income', icon: CircleDollarSign },
  { id: 'planned', label: 'Planned expenses', icon: Sparkles },
  { id: 'activity', label: 'Activity', icon: RefreshCw },
  { id: 'recurring', label: 'Recurring', icon: Repeat2 }
];

const activityItems = [
  { id: 't1', date: 'Jul 15', label: 'Whole Foods Market', category: 'Groceries', amount: -86.42, account: 'Amex Gold', reimbursable: false },
  { id: 't2', date: 'Jul 15', label: 'CTA Ventra', category: 'Transportation', amount: -25, account: 'Chase Checking', reimbursable: false },
  { id: 't3', date: 'Jul 14', label: 'VINCI reimbursement', category: 'Reimbursement', amount: 286.2, account: 'Chase Checking', reimbursable: true },
  { id: 't4', date: 'Jul 14', label: 'Neo business travel', category: 'Company expense', amount: -486.2, account: 'Amex Gold', reimbursable: true },
  { id: 't5', date: 'Jul 13', label: 'Life Time Chicago', category: 'Fitness', amount: -199, account: 'Amex Gold', reimbursable: false },
  { id: 't6', date: 'Jul 12', label: 'Target', category: 'Home', amount: -143.67, account: 'Chase Freedom', reimbursable: false },
  { id: 't7', date: 'Jul 11', label: 'Salary', category: 'Income', amount: 3337.42, account: 'Chase Checking', reimbursable: false }
];

const recurringItems = [
  { name: 'Rent', cadence: 'Monthly · day 1', amount: 1487.5, confidence: 'Confirmed', risk: 'severe' as const },
  { name: 'Parking', cadence: 'Monthly · day 1', amount: 250, confidence: 'Confirmed', risk: 'material' as const },
  { name: 'Lendbuzz', cadence: 'Monthly · day 20', amount: 480.2, confidence: 'Manual', risk: 'material' as const },
  { name: 'Auto insurance', cadence: 'Monthly · day 28', amount: 162.01, confidence: 'Confirmed', risk: 'severe' as const },
  { name: 'Spotify', cadence: 'Monthly · day 21', amount: 11.99, confidence: 'Predicted', risk: 'flexible' as const },
  { name: 'Salary', cadence: 'Every 14 days', amount: 3337.42, confidence: 'Confirmed', risk: 'protected' as const }
];

function accountGroup(account: typeof accounts[number]) {
  if (account.type === 'Checking') return 'Checking';
  if (account.type === 'Savings') return 'Savings';
  if (account.type === 'Loan') return 'Loans';
  return 'Cards';
}

export function DataContent({ initialTab = 'accounts' }: { initialTab?: DataTab }) {
  const [tab, setTab] = useState<DataTab>(initialTab);
  const [query, setQuery] = useState('');
  const [showPlannedExpense, setShowPlannedExpense] = useState(false);
  const { hidden } = useBalancePrivacy();
  const fx = useEurUsdRate();
  const { plannedExpenses, updatePlannedExpense, removePlannedExpense } = usePlanningModel();
  const normalized = query.trim().toLowerCase();

  const filteredAccounts = useMemo(() => accounts.filter((account) => `${account.institution} ${account.name} ${account.type} ${account.mask}`.toLowerCase().includes(normalized)), [normalized]);
  const filteredActivity = useMemo(() => activityItems.filter((item) => `${item.label} ${item.category} ${item.account}`.toLowerCase().includes(normalized)), [normalized]);
  const groups = ['Checking', 'Savings', 'Cards', 'Loans'].map((group) => ({ group, items: filteredAccounts.filter((account) => accountGroup(account) === group) })).filter((item) => item.items.length);

  return (
    <div className="page-stack data-page">
      <PageHeader title="Data" description="The structured inputs that feed the forecast, planner, and consequence engine.">
        <button type="button" className="button button-primary" onClick={() => setShowPlannedExpense(true)}><Plus size={17} /> Plan expense</button>
      </PageHeader>

      <section className="data-command-card card">
        <div className="data-tabs" role="tablist" aria-label="Financial data sections">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button type="button" role="tab" aria-selected={tab === id} className={tab === id ? 'active' : ''} key={id} onClick={() => setTab(id)}><Icon size={16} /><span>{label}</span>{id === 'planned' && plannedExpenses.length > 0 && <i>{plannedExpenses.length}</i>}</button>
          ))}
        </div>
        {(tab === 'accounts' || tab === 'activity') && (
          <label className="search-field data-search"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={tab === 'accounts' ? 'Search accounts or institutions' : 'Search activity, category, or account'} />{query && <button type="button" onClick={() => setQuery('')} aria-label="Clear search"><X size={15} /></button>}</label>
        )}
      </section>

      {tab === 'accounts' && (
        <div className="data-account-groups">
          {groups.map(({ group, items }) => (
            <section className="card data-account-group" key={group}>
              <header><div><span className="eyebrow">{group}</span><h2>{items.length} {items.length === 1 ? 'account' : 'accounts'}</h2></div><strong>{currency(Math.abs(items.reduce((sum, item) => sum + (item.currency === 'EUR' ? item.balance * fx.rate : item.balance), 0)), 'USD', hidden)}</strong></header>
              <div>
                {items.map((account) => (
                  <Link href="/accounts/" className="data-account-row" key={account.id}>
                    <InstitutionMark name={account.institution} tone={account.tone} />
                    <span><strong>{account.name}</strong><small>{account.institution} · {account.type} · •••• {account.mask}</small></span>
                    <span className="data-account-balance"><strong>{currency(Math.abs(account.balance), account.currency, hidden)}</strong><small>{account.freshness}</small></span>
                    <StatusChip risk={account.status === 'Needs review' ? 'cost' : account.status === 'Manual' ? 'flexible' : 'protected'} label={account.status} small />
                    <ChevronRight size={17} />
                  </Link>
                ))}
              </div>
            </section>
          ))}
          {!groups.length && <div className="card data-empty-state"><Search size={22} /><h2>No accounts found</h2><p>Try another institution, account name, or last four digits.</p></div>}
        </div>
      )}

      {tab === 'obligations' && (
        <section className="card data-table-card">
          <div className="card-heading-row"><div><span className="eyebrow">Required and expected</span><h2>Obligation registry</h2><p>Dates, payment sources, funding status, and consequence severity used by the model.</p></div><Link href="/obligations/" className="button button-secondary">Open consequence view</Link></div>
          <div className="data-obligation-list">
            {obligations.map((item) => (
              <Link href="/obligations/" className="data-obligation-row" key={item.id}>
                <InstitutionMark name={item.institution ?? item.name} size="small" />
                <span><strong>{item.name}</strong><small>{item.account}</small></span>
                <span><strong>{currency(item.amount, 'USD', hidden)}</strong><small>{item.dateLabel}</small></span>
                <StatusChip risk={item.risk} />
                <ChevronRight size={17} />
              </Link>
            ))}
          </div>
        </section>
      )}

      {tab === 'income' && (
        <section className="data-income-grid">
          <div className="card data-income-hero"><span className="eyebrow">Next confirmed income</span><h2>{currency(3337.42, 'USD', hidden)}</h2><p>Salary · July 22 · Chase checking</p><StatusChip risk="protected" label="Bank pattern confirmed" /></div>
          <div className="card data-income-list"><div className="card-heading-row"><div><span className="eyebrow">Expected inflows</span><h2>Income and reimbursements</h2></div></div>{timelineEvents.filter((item) => item.amount > 0).map((item) => <div className="income-row" key={item.label}><span className="event-direction positive"><ArrowUpRight size={17} /></span><span><strong>{item.label}</strong><small>{item.category} · {item.date}</small></span><strong>+{currency(item.amount, 'USD', hidden)}</strong><StatusChip risk="protected" label="Confirmed" small /></div>)}<div className="income-row"><span className="event-direction positive"><ArrowUpRight size={17} /></span><span><strong>Neo reimbursement</strong><small>Company expense · July 29</small></span><strong>+{currency(486.2, 'USD', hidden)}</strong><StatusChip risk="flexible" label="Expected" small /></div></div>
        </section>
      )}

      {tab === 'planned' && (
        <section className="card planned-data-card">
          <div className="card-heading-row"><div><span className="eyebrow">Future decisions</span><h2>Planned expenses</h2><p>Placeholders remain in the model until purchased, matched to a transaction, postponed, or canceled.</p></div><button type="button" className="button button-primary" onClick={() => setShowPlannedExpense(true)}><Plus size={16} /> New expense</button></div>
          {plannedExpenses.length ? <div className="planned-data-list">{plannedExpenses.map((expense) => { const account = getPlanningAccount(expense.accountId); const cashDate = projectedCardPaymentDate(expense.purchaseDate, account); return <article className={`planned-data-row status-${expense.status}`} key={expense.id}><InstitutionMark name={account.institution} tone={account.institution === 'Amex' ? 'blue' : 'slate'} /><span><strong>{expense.name}</strong><small>{accountLabel(expense.accountId)} · purchase {expense.purchaseDate}</small></span><span><strong>{currency(expense.amount, expense.currency, hidden)}</strong><small>Cash impact {cashDate}</small></span><StatusChip risk={expense.status === 'cancelled' ? 'flexible' : 'cost'} label={expense.status} small /><div className="planned-row-actions"><button type="button" onClick={() => updatePlannedExpense(expense.id, { status: expense.status === 'cancelled' ? 'planned' : 'cancelled' })}>{expense.status === 'cancelled' ? 'Restore' : 'Cancel'}</button><button type="button" onClick={() => removePlannedExpense(expense.id)}>Delete</button></div></article>; })}</div> : <button type="button" className="planned-empty-state" onClick={() => setShowPlannedExpense(true)}><Sparkles size={22} /><span><strong>No planned expenses</strong><small>Test a large purchase against cash flow and card cycles before making it.</small></span></button>}
        </section>
      )}

      {tab === 'activity' && (
        <section className="card data-table-card">
          <div className="card-heading-row"><div><span className="eyebrow">Observed data</span><h2>Recent activity</h2><p>Transactions will later be categorized, matched to plans, and used to retrain everyday spending.</p></div><StatusChip risk="flexible" label={`${filteredActivity.length} results`} small /></div>
          <div className="activity-list">{filteredActivity.map((item) => <div className="activity-row" key={item.id}><span className={`event-direction ${item.amount > 0 ? 'positive' : 'negative'}`}>{item.amount > 0 ? <ArrowUpRight size={17} /> : <ArrowDownRight size={17} />}</span><span><strong>{item.label}</strong><small>{item.category} · {item.account}</small></span><span><strong className={item.amount > 0 ? 'positive-text' : ''}>{item.amount > 0 ? '+' : ''}{currency(item.amount, 'USD', hidden)}</strong><small>{item.date}</small></span>{item.reimbursable ? <StatusChip risk="flexible" label="Reimbursable" small /> : <span />}</div>)}</div>
        </section>
      )}

      {tab === 'recurring' && (
        <section className="card data-table-card"><div className="card-heading-row"><div><span className="eyebrow">Pattern detection</span><h2>Recurring model inputs</h2><p>Confirmed and predicted schedules that become future forecast events.</p></div><Repeat2 size={20} className="brand-icon" /></div><div className="recurring-list">{recurringItems.map((item) => <div className="recurring-row" key={item.name}><CalendarClock size={18} /><span><strong>{item.name}</strong><small>{item.cadence}</small></span><strong>{currency(item.amount, 'USD', hidden)}</strong><StatusChip risk={item.risk} label={item.confidence} small /></div>)}</div></section>
      )}

      <PlannedExpenseDialog open={showPlannedExpense} onClose={() => setShowPlannedExpense(false)} />
    </div>
  );
}

