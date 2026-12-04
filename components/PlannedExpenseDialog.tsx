'use client';

import { useMemo, useState } from 'react';
import {
  BriefcaseBusiness,
  CalendarDays,
  Check,
  CreditCard,
  Info,
  Landmark,
  Sparkles,
  X
} from 'lucide-react';
import { PremiumSelect } from '@/components/PremiumSelect';
import { StatusChip } from '@/components/ui';
import { useBalancePrivacy } from '@/components/AppShell';
import { usePlanningModel } from '@/components/ModelContext';
import { currency, utilization } from '@/data/mock';
import { buildForecast } from '@/lib/forecast';
import {
  accountLabel,
  expenseRisk,
  getPlanningAccount,
  planningAccounts,
  projectedCardPaymentDate,
  type PlannedExpense
} from '@/lib/planning';

const CATEGORIES = ['Home', 'Travel', 'Vehicle', 'Health', 'Technology', 'Education', 'Other'] as const;

type Category = typeof CATEGORIES[number];

export function PlannedExpenseDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { hidden } = useBalancePrivacy();
  const { dailySpendingAverage, plannedExpenses, addPlannedExpense } = usePlanningModel();
  const [name, setName] = useState('Planned purchase');
  const [amount, setAmount] = useState('1200');
  const [maximumAmount, setMaximumAmount] = useState('1400');
  const [purchaseDate, setPurchaseDate] = useState('2026-08-10');
  const [accountId, setAccountId] = useState('amex-gold');
  const [category, setCategory] = useState<Category>('Home');
  const [flexibleDate, setFlexibleDate] = useState(true);
  const [essential, setEssential] = useState(false);
  const [companyExpense, setCompanyExpense] = useState(false);
  const [reimbursementAmount, setReimbursementAmount] = useState('1200');
  const [reimbursementDate, setReimbursementDate] = useState('2026-08-25');
  const [showAdvanced, setShowAdvanced] = useState(false);

  const normalizedAmount = Math.max(0, Number(amount) || 0);
  const normalizedMaximum = Math.max(normalizedAmount, Number(maximumAmount) || normalizedAmount);
  const account = getPlanningAccount(accountId);
  const paymentDate = projectedCardPaymentDate(purchaseDate, account);

  const draftExpense = useMemo<PlannedExpense>(() => ({
    id: 'draft-planned-expense',
    name: name.trim() || 'Planned purchase',
    amount: normalizedAmount,
    maximumAmount: normalizedMaximum,
    purchaseDate,
    accountId,
    category,
    currency: account.currency,
    flexibleDate,
    essential,
    companyExpense,
    reimbursementAmount: companyExpense ? Math.max(0, Number(reimbursementAmount) || normalizedAmount) : undefined,
    reimbursementDate: companyExpense ? reimbursementDate : undefined,
    status: 'planned'
  }), [account.currency, accountId, category, companyExpense, essential, flexibleDate, name, normalizedAmount, normalizedMaximum, purchaseDate, reimbursementAmount, reimbursementDate]);

  const comparison = useMemo(() => {
    const before = buildForecast({ dailySpendingAverage, plannedExpenses });
    const after = buildForecast({ dailySpendingAverage, plannedExpenses: [...plannedExpenses, draftExpense] });
    return {
      before,
      after,
      difference: after.lowest.expected.amount - before.lowest.expected.amount
    };
  }, [dailySpendingAverage, draftExpense, plannedExpenses]);

  if (!open) return null;

  const risk = comparison.after.lowest.expected.amount < 0
    ? 'severe'
    : comparison.after.lowest.expected.amount < comparison.after.reserve
      ? 'material'
      : expenseRisk(normalizedAmount, essential);
  const creditAfter = account.type === 'credit' && account.creditLimit
    ? ((371 + normalizedAmount) / account.creditLimit) * 100
    : null;
  const suggestedDate = flexibleDate && comparison.after.lowest.expected.amount < comparison.after.reserve ? '2026-08-23' : null;

  const save = () => {
    if (!normalizedAmount || !purchaseDate) return;
    addPlannedExpense({ ...draftExpense, id: `planned-${Date.now()}` });
    onClose();
  };

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.currentTarget === event.target && onClose()}>
      <section className="planned-expense-modal" role="dialog" aria-modal="true" aria-labelledby="planned-expense-title">
        <header className="modal-header">
          <div>
            <span className="eyebrow">Decision input</span>
            <h2 id="planned-expense-title">Plan an expense</h2>
            <p>Test the cash, credit, and timing impact before committing to the purchase.</p>
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Close planned expense"><X size={19} /></button>
        </header>

        <div className="planned-expense-layout">
          <form className="planned-expense-form" onSubmit={(event) => { event.preventDefault(); save(); }}>
            <label className="field-label">
              <span>Description</span>
              <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Furniture, trip, repair..." />
            </label>

            <div className="form-grid two-columns">
              <label className="field-label amount-field">
                <span>Expected amount</span>
                <div className="input-with-prefix"><span>$</span><input inputMode="decimal" value={amount} onChange={(event) => setAmount(event.target.value)} /></div>
              </label>
              <label className="field-label">
                <span>Purchase date</span>
                <div className="input-with-icon"><CalendarDays size={16} /><input type="date" value={purchaseDate} onChange={(event) => setPurchaseDate(event.target.value)} /></div>
              </label>
            </div>

            <div className="form-grid two-columns">
              <div className="field-label">
                <span>Payment method</span>
                <PremiumSelect
                  value={accountId}
                  onChange={setAccountId}
                  label="Payment method"
                  icon={account.type === 'credit' || account.type === 'charge' ? <CreditCard size={16} /> : <Landmark size={16} />}
                  options={planningAccounts.map((item) => ({ value: item.id, label: `${item.institution} ${item.name} · •••• ${item.mask}` }))}
                />
              </div>
              <div className="field-label">
                <span>Category</span>
                <PremiumSelect
                  value={category}
                  onChange={setCategory}
                  label="Expense category"
                  options={CATEGORIES.map((item) => ({ value: item, label: item }))}
                />
              </div>
            </div>

            <div className="planning-toggle-grid">
              <button type="button" className={`planning-toggle ${flexibleDate ? 'active' : ''}`} onClick={() => setFlexibleDate((current) => !current)}>
                <CalendarDays size={17} /><span><strong>Date can move</strong><small>Ante Delta may suggest a safer date.</small></span>{flexibleDate && <Check size={16} />}
              </button>
              <button type="button" className={`planning-toggle ${companyExpense ? 'active' : ''}`} onClick={() => setCompanyExpense((current) => !current)}>
                <BriefcaseBusiness size={17} /><span><strong>Company expense</strong><small>Add an expected reimbursement.</small></span>{companyExpense && <Check size={16} />}
              </button>
              <button type="button" className={`planning-toggle ${essential ? 'active' : ''}`} onClick={() => setEssential((current) => !current)}>
                <Sparkles size={17} /><span><strong>Essential purchase</strong><small>Give this expense higher priority.</small></span>{essential && <Check size={16} />}
              </button>
            </div>

            {companyExpense && (
              <div className="form-grid two-columns inset-form-section">
                <label className="field-label">
                  <span>Expected reimbursement</span>
                  <div className="input-with-prefix"><span>$</span><input inputMode="decimal" value={reimbursementAmount} onChange={(event) => setReimbursementAmount(event.target.value)} /></div>
                </label>
                <label className="field-label">
                  <span>Expected reimbursement date</span>
                  <input type="date" value={reimbursementDate} onChange={(event) => setReimbursementDate(event.target.value)} />
                </label>
              </div>
            )}

            <button type="button" className="advanced-toggle" onClick={() => setShowAdvanced((current) => !current)}>{showAdvanced ? 'Hide range assumptions' : 'Add amount uncertainty'}</button>
            {showAdvanced && (
              <label className="field-label inset-form-section">
                <span>Maximum expected amount</span>
                <div className="input-with-prefix"><span>$</span><input inputMode="decimal" value={maximumAmount} onChange={(event) => setMaximumAmount(event.target.value)} /></div>
                <small>The conservative forecast uses this value.</small>
              </label>
            )}
          </form>

          <aside className="planned-expense-preview">
            <div className="preview-heading">
              <span className="eyebrow">Before you save</span>
              <h3>Forecast impact</h3>
              <StatusChip risk={risk} />
            </div>

            <div className="before-after-grid">
              <div><span>Before</span><strong>{currency(comparison.before.lowest.expected.amount, 'USD', hidden)}</strong><small>Lowest projected</small></div>
              <div className="after-value"><span>After</span><strong>{currency(comparison.after.lowest.expected.amount, 'USD', hidden)}</strong><small>{currency(comparison.difference, 'USD', hidden)} change</small></div>
            </div>

            <div className="impact-list">
              <div><span>Purchase method</span><strong>{accountLabel(accountId)}</strong></div>
              <div><span>Cash-impact date</span><strong>{account.type === 'credit' || account.type === 'charge' ? paymentDate : purchaseDate}</strong></div>
              <div><span>Safe to spend after</span><strong>{currency(comparison.after.safeToSpend, 'USD', hidden)}</strong></div>
              <div><span>Credit impact</span><strong>{creditAfter === null ? account.type === 'charge' ? 'No revolving utilization' : 'None' : `${utilization.overall.toFixed(1)}% → ${creditAfter.toFixed(1)}%`}</strong></div>
            </div>

            {suggestedDate && (
              <div className="recommendation-callout">
                <Sparkles size={18} />
                <div><strong>Safer timing available</strong><p>Moving the purchase to August 23 places it after the next salary cycle and improves the modeled cash buffer.</p></div>
              </div>
            )}

            <div className="modal-information-note"><Info size={16} /><span>Card purchases affect utilization on the purchase date and checking cash on the projected card-payment date.</span></div>

            <div className="modal-actions">
              <button type="button" className="button button-secondary" onClick={onClose}>Cancel</button>
              <button type="button" className="button button-primary" onClick={save} disabled={!normalizedAmount}>Add to forecast</button>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
