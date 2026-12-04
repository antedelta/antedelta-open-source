'use client';

import { useMemo, useState } from 'react';
import {
  ArrowDownAZ,
  ArrowDownWideNarrow,
  Banknote,
  CarFront,
  ChevronDown,
  CircleAlert,
  CircleDollarSign,
  CreditCard,
  Landmark,
  Layers3,
  Link2,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  WalletCards,
  X
} from 'lucide-react';
import { AppShell, useBalancePrivacy } from '@/components/AppShell';
import { InstitutionMark, PageHeader, SecondaryButton, StatusChip } from '@/components/ui';
import { PremiumSelect } from '@/components/PremiumSelect';
import { accounts, currency } from '@/data/mock';
import { useEurUsdRate } from '@/hooks/useEurUsdRate';

type CurrencyFilter = 'All' | 'USD' | 'EUR';
type SortMode = 'recommended' | 'balance' | 'institution' | 'freshness';
type Account = (typeof accounts)[number];
type AccountGroupKey = 'cash' | 'savings' | 'credit' | 'loans';

const groupConfiguration: Record<AccountGroupKey, {
  label: string;
  description: string;
  icon: typeof Banknote;
  order: number;
}> = {
  cash: {
    label: 'Cash accounts',
    description: 'Checking and daily spending accounts',
    icon: Banknote,
    order: 0
  },
  savings: {
    label: 'Savings',
    description: 'Cash held outside day-to-day spending',
    icon: Landmark,
    order: 1
  },
  credit: {
    label: 'Credit and charge cards',
    description: 'Revolving credit and statement balances',
    icon: CreditCard,
    order: 2
  },
  loans: {
    label: 'Loans',
    description: 'Secured and installment debt',
    icon: CarFront,
    order: 3
  }
};

function groupForAccount(account: Account): AccountGroupKey {
  if (account.type === 'Savings') return 'savings';
  if (account.type === 'Credit card' || account.type === 'Charge card') return 'credit';
  if (account.type === 'Loan') return 'loans';
  return 'cash';
}

function usdValue(account: Account, eurUsdRate: number) {
  const rate = account.currency === 'EUR' ? eurUsdRate : 1;
  return account.balance * rate;
}

function formatRateDate(rateDate: string) {
  if (!rateDate) return 'Fallback rate';
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(`${rateDate}T12:00:00Z`));
}

function freshnessRank(freshness: string) {
  if (freshness.includes('2h')) return 0;
  if (freshness.includes('3h')) return 1;
  if (freshness.includes('yesterday')) return 2;
  if (freshness.includes('Confirmed')) return 3;
  return 4;
}

function statusChip(account: Account) {
  if (account.status === 'Connected') return <StatusChip risk="protected" label="Current" small />;
  if (account.status === 'Manual') return <StatusChip risk="flexible" label="Manual" small />;
  return <StatusChip risk="cost" label="Review" small />;
}

function AccountsContent() {
  const { hidden } = useBalancePrivacy();
  const fx = useEurUsdRate();
  const [currencyFilter, setCurrencyFilter] = useState<CurrencyFilter>('All');
  const [query, setQuery] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('recommended');
  const [expandedAccount, setExpandedAccount] = useState<string | null>('sg-checking');

  const totals = useMemo(() => {
    const positiveAccounts = accounts.filter((account) => account.balance > 0);
    const cashAccounts = positiveAccounts.filter((account) => groupForAccount(account) === 'cash');
    const savingsAccounts = positiveAccounts.filter((account) => groupForAccount(account) === 'savings');
    const creditAccounts = accounts.filter((account) => groupForAccount(account) === 'credit');
    const loanAccounts = accounts.filter((account) => groupForAccount(account) === 'loans');
    const eurCash = positiveAccounts.filter((account) => account.currency === 'EUR').reduce((sum, account) => sum + usdValue(account, fx.rate), 0);
    const liquidCash = positiveAccounts.reduce((sum, account) => sum + usdValue(account, fx.rate), 0);

    return {
      liquidCash,
      checking: cashAccounts.reduce((sum, account) => sum + usdValue(account, fx.rate), 0),
      savings: savingsAccounts.reduce((sum, account) => sum + usdValue(account, fx.rate), 0),
      cardBalances: Math.abs(creditAccounts.reduce((sum, account) => sum + usdValue(account, fx.rate), 0)),
      loanBalance: Math.abs(loanAccounts.reduce((sum, account) => sum + usdValue(account, fx.rate), 0)),
      eurExposure: liquidCash ? (eurCash / liquidCash) * 100 : 0,
      currentConnections: accounts.filter((account) => account.status === 'Connected').length
    };
  }, [fx.rate]);

  const groupedAccounts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const filtered = accounts.filter((account) => {
      const matchesCurrency = currencyFilter === 'All' || account.currency === currencyFilter;
      const searchable = `${account.institution} ${account.name} ${account.type} ${account.mask}`.toLowerCase();
      return matchesCurrency && (!normalizedQuery || searchable.includes(normalizedQuery));
    });

    const sorted = [...filtered].sort((a, b) => {
      if (sortMode === 'balance') return Math.abs(usdValue(b, fx.rate)) - Math.abs(usdValue(a, fx.rate));
      if (sortMode === 'institution') return `${a.institution} ${a.name}`.localeCompare(`${b.institution} ${b.name}`);
      if (sortMode === 'freshness') return freshnessRank(a.freshness) - freshnessRank(b.freshness);

      const groupDifference = groupConfiguration[groupForAccount(a)].order - groupConfiguration[groupForAccount(b)].order;
      if (groupDifference !== 0) return groupDifference;
      return Math.abs(usdValue(b, fx.rate)) - Math.abs(usdValue(a, fx.rate));
    });

    return (Object.keys(groupConfiguration) as AccountGroupKey[])
      .map((key) => ({
        key,
        ...groupConfiguration[key],
        accounts: sorted.filter((account) => groupForAccount(account) === key)
      }))
      .filter((group) => group.accounts.length > 0);
  }, [currencyFilter, fx.rate, query, sortMode]);

  const resultCount = groupedAccounts.reduce((count, group) => count + group.accounts.length, 0);
  const checkingShare = totals.liquidCash ? (totals.checking / totals.liquidCash) * 100 : 0;
  const savingsShare = 100 - checkingShare;

  return (
    <div className="page-stack accounts-page">
      <PageHeader title="Accounts" description="One consolidated view, grouped by account type and expressed in U.S. dollars.">
        <SecondaryButton><Plus size={17} /> Add account</SecondaryButton>
      </PageHeader>

      <section className="card accounts-picture-card">
        <div className="accounts-picture-main">
          <span className="eyebrow">Liquid financial picture</span>
          <div className="accounts-picture-value-row">
            <strong>{currency(totals.liquidCash, 'USD', hidden)}</strong>
            <StatusChip risk="protected" label={`${totals.currentConnections} connections current`} small />
          </div>
          <p>EUR balances use the latest available ECB daily reference rate. This is a valuation rate, not a guaranteed Revolut execution quote.</p>
          <div className={`fx-rate-strip fx-rate-${fx.status}`}>
            <CircleDollarSign size={16} />
            <span><strong>€1 = ${fx.rate.toFixed(4)}</strong> USD</span>
            <span>{fx.status === 'fresh' ? 'ECB reference' : fx.status === 'cached' ? 'Last known ECB rate' : fx.status === 'loading' ? 'Updating rate' : 'Prototype fallback'}</span>
            <span>{formatRateDate(fx.rateDate)}</span>
            <button type="button" onClick={() => void fx.refresh()} aria-label="Refresh EUR to USD exchange rate" title="Refresh exchange rate">
              <RefreshCw size={14} className={fx.isRefreshing ? 'fx-rate-spinning' : ''} />
            </button>
          </div>

          <div className="liquidity-bar" aria-label={`${checkingShare.toFixed(0)} percent checking and ${savingsShare.toFixed(0)} percent savings`}>
            <span className="liquidity-checking" style={{ width: `${checkingShare}%` }} />
            <span className="liquidity-savings" style={{ width: `${savingsShare}%` }} />
          </div>
          <div className="liquidity-legend">
            <span><i className="legend-checking" /> Checking <strong>{currency(totals.checking, 'USD', hidden)}</strong></span>
            <span><i className="legend-savings" /> Savings <strong>{currency(totals.savings, 'USD', hidden)}</strong></span>
          </div>
        </div>

        <div className="accounts-picture-metrics">
          <div>
            <span>Card balances</span>
            <strong>{currency(totals.cardBalances, 'USD', hidden)}</strong>
            <small>Charge and revolving cards</small>
          </div>
          <div>
            <span>Auto loan</span>
            <strong>{currency(totals.loanBalance, 'USD', hidden)}</strong>
            <small>Manual balance</small>
          </div>
          <div>
            <span>EUR exposure</span>
            <strong>{totals.eurExposure.toFixed(1)}%</strong>
            <small>Of liquid cash, converted</small>
          </div>
        </div>
      </section>

      <section className="card account-controls" aria-label="Account search and filters">
        <label className="search-field account-search-field">
          <Search size={17} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search institution, account, or last four"
            aria-label="Search accounts"
          />
          {query && (
            <button className="search-clear-button" onClick={() => setQuery('')} aria-label="Clear account search">
              <X size={15} />
            </button>
          )}
        </label>

        <div className="account-control-cluster">
          <div className="segmented-control account-currency-filter" aria-label="Filter by original currency">
            {(['All', 'USD', 'EUR'] as const).map((item) => (
              <button
                key={item}
                className={currencyFilter === item ? 'active' : ''}
                onClick={() => setCurrencyFilter(item)}
                aria-pressed={currencyFilter === item}
              >
                {item}
              </button>
            ))}
          </div>

          <PremiumSelect
            value={sortMode}
            onChange={setSortMode}
            label="Sort accounts"
            icon={<SlidersHorizontal size={16} />}
            options={[
              { value: 'recommended', label: 'Recommended order' },
              { value: 'balance', label: 'Largest balance' },
              { value: 'institution', label: 'Institution A–Z' },
              { value: 'freshness', label: 'Most recently updated' }
            ]}
          />
        </div>
      </section>

      <div className="account-results-heading">
        <div>
          <span className="eyebrow">Account directory</span>
          <h2>{resultCount} {resultCount === 1 ? 'account' : 'accounts'}</h2>
        </div>
        <span>Primary values shown in USD</span>
      </div>

      {groupedAccounts.length > 0 ? (
        <div className="account-groups">
          {groupedAccounts.map((group) => {
            const GroupIcon = group.icon;
            const groupTotal = group.accounts.reduce((sum, account) => sum + usdValue(account, fx.rate), 0);
            return (
              <section className="card account-group" key={group.key}>
                <header className="account-group-header">
                  <div className="account-group-title">
                    <span className="account-group-icon"><GroupIcon size={18} /></span>
                    <div>
                      <h2>{group.label}</h2>
                      <p>{group.description}</p>
                    </div>
                  </div>
                  <div className="account-group-total">
                    <span>{group.accounts.length} {group.accounts.length === 1 ? 'account' : 'accounts'}</span>
                    <strong>{currency(Math.abs(groupTotal), 'USD', hidden)}</strong>
                  </div>
                </header>

                <div className="account-list">
                  {group.accounts.map((account) => {
                    const expanded = expandedAccount === account.id;
                    const converted = usdValue(account, fx.rate);
                    const hasConversion = account.currency !== 'USD';
                    return (
                      <article className={`account-list-item ${expanded ? 'expanded' : ''}`} key={account.id}>
                        <button
                          className="account-list-row"
                          onClick={() => setExpandedAccount(expanded ? null : account.id)}
                          aria-expanded={expanded}
                        >
                          <InstitutionMark name={account.institution} tone={account.tone} size="normal" />
                          <div className="account-list-identity">
                            <strong>{account.name}</strong>
                            <span>{account.institution} · {account.type} · •••• {account.mask}</span>
                          </div>
                          <div className="account-list-status">{statusChip(account)}</div>
                          <div className="account-list-value">
                            <strong>{currency(converted, 'USD', hidden)}</strong>
                            <span>{hasConversion ? `${currency(account.balance, account.currency, hidden)} original` : account.freshness}</span>
                          </div>
                          <ChevronDown className="account-row-chevron" size={18} />
                        </button>

                        {expanded && (
                          <div className="account-expanded-panel">
                            <div className="account-expanded-grid">
                              <div>
                                <span>Original balance</span>
                                <strong>{currency(account.balance, account.currency, hidden)}</strong>
                              </div>
                              <div>
                                <span>USD equivalent</span>
                                <strong>{currency(converted, 'USD', hidden)}</strong>
                              </div>
                              <div>
                                <span>Data freshness</span>
                                <strong>{account.freshness}</strong>
                              </div>
                              <div>
                                <span>Connection</span>
                                <strong>{account.status}</strong>
                              </div>
                              {hasConversion && (
                                <>
                                  <div>
                                    <span>FX reference</span>
                                    <strong>€1 = ${fx.rate.toFixed(4)}</strong>
                                  </div>
                                  <div>
                                    <span>Rate date</span>
                                    <strong>{formatRateDate(fx.rateDate)}</strong>
                                  </div>
                                </>
                              )}
                            </div>
                            {account.status === 'Needs review' && (
                              <div className="account-review-note">
                                <CircleAlert size={17} />
                                <div>
                                  <strong>Recent activity may be missing</strong>
                                  <p>This account has not refreshed for three days. Forecasts should treat its balance as lower confidence.</p>
                                </div>
                              </div>
                            )}
                            <div className="account-expanded-actions">
                              <button className="button button-secondary"><WalletCards size={16} /> View activity</button>
                              <button className="button button-secondary"><SlidersHorizontal size={16} /> Account settings</button>
                              {account.status === 'Needs review' && <button className="button button-primary"><RefreshCw size={16} /> Reconnect</button>}
                            </div>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <section className="card account-empty-state">
          <Search size={24} />
          <h2>No matching accounts</h2>
          <p>Try another institution, account type, last four digits, or currency.</p>
          <button className="button button-secondary" onClick={() => { setQuery(''); setCurrencyFilter('All'); }}>Clear filters</button>
        </section>
      )}

      <section className="card connection-note accounts-connection-note">
        <div>
          <Link2 size={22} />
          <div>
            <h2>Connection quality</h2>
            <p>Chase, Amex, and Revolut are current. Lendbuzz remains manual, while SG is intentionally stale to demonstrate a degraded-data state.</p>
          </div>
        </div>
        <span className="confidence-label"><ShieldCheck size={13} /> Fictional prototype data</span>
      </section>
    </div>
  );
}

export default function AccountsPage() {
  return <AppShell><AccountsContent /></AppShell>;
}
