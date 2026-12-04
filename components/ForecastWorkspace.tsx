'use client';

import Link from 'next/link';
import { FormEvent, useCallback, useMemo, useState, type CSSProperties } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  BriefcaseBusiness,
  CalendarDays,
  ChevronDown,
  Info,
  Plus,
  ReceiptText,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
  Wallet,
  X
} from 'lucide-react';
import { useBalancePrivacy } from '@/components/AppShell';
import { CashForecastChart } from '@/components/CashForecastChart';
import { ForecastDecompositionChart } from '@/components/ForecastDecompositionChart';
import { PlannedExpenseDialog } from '@/components/PlannedExpenseDialog';
import { usePlanningModel } from '@/components/ModelContext';
import { PageHeader, StatusChip } from '@/components/ui';
import { currency, type RiskLevel } from '@/data/mock';
import { useStableRange } from '@/hooks/useStableRange';
import {
  buildForecast,
  defaultCompanyExpenses,
  defaultForecast,
  type CompanyExpense,
  type ForecastHorizon,
  type ForecastScenario
} from '@/lib/forecast';

const HORIZONS: Array<{ id: ForecastHorizon; label: string }> = [
  { id: 'smart', label: 'Smart' },
  { id: '30', label: '30D' },
  { id: '60', label: '60D' },
  { id: '90', label: '90D' }
];

const SCENARIOS: Array<{ id: ForecastScenario; label: string }> = [
  { id: 'expected', label: 'Expected' },
  { id: 'conservative', label: 'Conservative' },
  { id: 'confirmed', label: 'Confirmed only' }
];

const DEFAULT_DAILY_SPENDING = Math.round(defaultForecast.model.predictedDailyAverage);

function forecastRisk(lowest: number, reserve: number): RiskLevel {
  if (lowest < 0) return 'severe';
  if (lowest < reserve) return 'material';
  if (lowest < reserve * 1.4) return 'cost';
  return 'protected';
}

function riskCopy(risk: RiskLevel) {
  if (risk === 'severe') return 'The selected scenario projects a negative checking balance.';
  if (risk === 'material') return 'The selected scenario remains positive but falls below your protected reserve.';
  if (risk === 'cost') return 'The selected scenario remains above reserve with limited flexibility.';
  return 'The selected scenario protects required payments and your checking reserve.';
}

export function ForecastContent() {
  const [scenario, setScenario] = useState<ForecastScenario>('expected');
  const [horizon, setHorizon] = useState<ForecastHorizon>('smart');
  const [includePredictedSpending, setIncludePredictedSpending] = useState(true);
  const [includeCompanyExpenses, setIncludeCompanyExpenses] = useState(true);
  const [includeReimbursements, setIncludeReimbursements] = useState(true);
  const { dailySpendingAverage, setDailySpendingAverage, plannedExpenses } = usePlanningModel();
  const [isAdjustingSpending, setIsAdjustingSpending] = useState(false);
  const [companyExpenses, setCompanyExpenses] = useState<CompanyExpense[]>(defaultCompanyExpenses);
  const [showExpenseForm, setShowExpenseForm] = useState(false);
  const [showCalculation, setShowCalculation] = useState(false);
  const [showPlannedExpense, setShowPlannedExpense] = useState(false);
  const [expenseForm, setExpenseForm] = useState({
    label: 'Company expense',
    amount: '250',
    expenseDate: '2026-07-25',
    reimbursementDate: '2026-08-05',
    source: 'Employer'
  });
  const { hidden } = useBalancePrivacy();

  const commitDailySpending = useCallback((nextValue: number) => {
    setDailySpendingAverage(Math.max(0, Math.round(nextValue)));
  }, [setDailySpendingAverage]);

  const spendingRange = useStableRange(dailySpendingAverage, commitDailySpending, 180);

  const guidanceForecast = useMemo(() => buildForecast({
    horizon,
    includePredictedSpending,
    includeCompanyExpenses,
    includeReimbursements,
    companyExpenses,
    dailySpendingAverage: DEFAULT_DAILY_SPENDING,
    plannedExpenses
  }), [horizon, includePredictedSpending, includeCompanyExpenses, includeReimbursements, companyExpenses, plannedExpenses]);

  const forecast = useMemo(() => buildForecast({
    horizon,
    includePredictedSpending,
    includeCompanyExpenses,
    includeReimbursements,
    companyExpenses,
    dailySpendingAverage,
    plannedExpenses
  }), [horizon, includePredictedSpending, includeCompanyExpenses, includeReimbursements, companyExpenses, dailySpendingAverage, plannedExpenses]);

  const lowest = forecast.lowest[scenario];
  const currentRisk = forecastRisk(lowest.amount, forecast.reserve);
  const weekdayMax = Math.max(...forecast.model.weekdayAverages.map((item) => item.amount));
  const visibleEvents = forecast.events.slice(0, horizon === '90' ? 14 : 10);
  const eventsBeforeIncome = forecast.events.filter((event) => event.date < '2026-07-22');
  const requiredBeforeIncome = eventsBeforeIncome.filter((event) => event.amount < 0).reduce((sum, event) => sum - event.amount, 0);
  const dailyBeforeIncome = forecast.points.filter((point) => point.dateISO < '2026-07-22').reduce((sum, point) => sum + point.predictedSpend, 0);

  // The range geometry is based on the model forecast, not the thumb value.
  // This keeps min/max and threshold markers fixed while the user drags.
  const reserveThreshold = Math.round(guidanceForecast.spendingGuidance.reserveDailyAverage);
  const breakEvenThreshold = Math.round(guidanceForecast.spendingGuidance.breakEvenDailyAverage);
  const modelPrediction = Math.round(guidanceForecast.spendingGuidance.predictedDailyAverage);
  const sliderMax = Math.ceil(Math.max(
    modelPrediction * 2,
    breakEvenThreshold * 1.75,
    300
  ) / 10) * 10;
  const selectedSpending = Math.round(spendingRange.draftValue);
  const spendingRisk: RiskLevel = !guidanceForecast.spendingGuidance.fixedPlanCanStayAboveZero
    ? 'material'
    : selectedSpending <= reserveThreshold
      ? 'protected'
      : selectedSpending <= breakEvenThreshold
        ? 'flexible'
        : 'material';
  const reductionNeeded = Math.max(0, selectedSpending - breakEvenThreshold);
  const spendingMessage = !guidanceForecast.spendingGuidance.fixedPlanCanStayAboveZero
    ? 'Fixed payments create the shortfall. Adjust the payment plan rather than relying on spending cuts alone.'
    : selectedSpending <= reserveThreshold
      ? `This pace keeps the ${currency(forecast.reserve, 'USD', hidden)} reserve protected through ${guidanceForecast.spendingGuidance.targetDate}.`
      : selectedSpending <= breakEvenThreshold
        ? `This pace stays above $0, but the protected reserve is temporarily used.`
        : `Reduce the average by about ${currency(reductionNeeded, 'USD', hidden)} per day to avoid the modeled shortfall.`;

  const addCompanyExpense = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const amount = Number(expenseForm.amount);
    if (!Number.isFinite(amount) || amount <= 0) return;

    setCompanyExpenses((current) => [
      ...current,
      {
        id: `manual-${Date.now()}`,
        label: expenseForm.label.trim() || 'Company expense',
        amount,
        expenseDate: expenseForm.expenseDate,
        reimbursementDate: expenseForm.reimbursementDate,
        source: expenseForm.source.trim() || 'Employer'
      }
    ]);
    setShowExpenseForm(false);
  };

  return (
    <div className="page-stack forecast-v06-page forecast-v08-page">
      <PageHeader
        title="Forecast"
        description="A mathematical workspace for changing assumptions, inspecting events, and testing the financial path ahead."
      >
        <button type="button" className="button button-primary" onClick={() => setShowPlannedExpense(true)}><Plus size={17} /> Plan an expense</button>
        <a href="#forecast-assumptions" className="button button-secondary"><SlidersHorizontal size={17} /> Assumptions</a>
      </PageHeader>

      <section className="card forecast-command-card">
        <div className="forecast-command-copy">
          <span className="eyebrow">Adaptive horizon</span>
          <h2>{forecast.horizonLabel}</h2>
          <p>Smart mode reaches the latest important date across obligations, card cycles, and {plannedExpenses.length} planned {plannedExpenses.length === 1 ? 'expense' : 'expenses'}.</p>
        </div>
        <div className="forecast-control-stack">
          <div className="segmented-control forecast-horizon-control" aria-label="Forecast horizon">
            {HORIZONS.map((item) => (
              <button key={item.id} className={horizon === item.id ? 'active' : ''} onClick={() => setHorizon(item.id)}>{item.label}</button>
            ))}
          </div>
          <div className="segmented-control forecast-scenario-control" aria-label="Forecast scenario">
            {SCENARIOS.map((item) => (
              <button key={item.id} className={scenario === item.id ? 'active' : ''} onClick={() => setScenario(item.id)}>{item.label}</button>
            ))}
          </div>
        </div>
      </section>

      <section className="forecast-layout forecast-v06-layout">
        <div className="card large-forecast-panel forecast-engine-panel">
          <div className="card-heading-row">
            <div>
              <span className="eyebrow">Primary checking forecast</span>
              <h2>Projected Chase checking balance</h2>
            </div>
            <StatusChip risk={currentRisk} label={currentRisk === 'protected' ? 'Reserve protected' : 'Review required'} />
          </div>

          <div className="forecast-stat-strip">
            <div><span>Current available</span><strong>{currency(forecast.currentBalance, 'USD', hidden)}</strong><StatusChip risk="protected" label="Current" small /></div>
            <div><span>Lowest projected</span><strong className={currentRisk === 'protected' ? '' : 'warning-value'}>{currency(lowest.amount, 'USD', hidden)}</strong><StatusChip risk={currentRisk} label={lowest.date} small /></div>
            <div><span>Safe to spend now</span><strong className="brand-value">{currency(forecast.safeToSpend, 'USD', hidden)}</strong><StatusChip risk={forecast.safeToSpend > 0 ? 'flexible' : 'cost'} label="Until next salary" small /></div>
          </div>

          <div className={`daily-spending-control risk-${spendingRisk}`}>
            <div className="daily-spending-heading">
              <div>
                <span className="eyebrow">Everyday spending</span>
                <strong>{currency(selectedSpending, 'USD', hidden)}<small> / day</small></strong>
                <p>Predicted by default. Move the slider to test a different daily pace.</p>
              </div>
              <div className="daily-spending-actions">
                <StatusChip
                  risk={spendingRisk}
                  label={spendingRisk === 'protected' ? 'Reserve protected' : spendingRisk === 'flexible' ? 'Stays positive' : 'Reduce spending'}
                />
                {selectedSpending !== modelPrediction && (
                  <button className="text-button" onClick={() => spendingRange.reset(modelPrediction)}><RotateCcw size={14} /> Use prediction</button>
                )}
              </div>
            </div>

            <input
              aria-label="Average everyday spending per day"
              type="range"
              min="0"
              max={sliderMax}
              step="1"
              value={spendingRange.draftValue}
              disabled={!includePredictedSpending}
              aria-valuetext={`${Math.round(spendingRange.draftValue)} dollars per day`}
              onPointerDown={() => setIsAdjustingSpending(true)}
              onPointerUp={() => {
                setIsAdjustingSpending(false);
                spendingRange.commitNow();
              }}
              onPointerCancel={() => {
                setIsAdjustingSpending(false);
                spendingRange.commitNow();
              }}
              onBlur={() => {
                setIsAdjustingSpending(false);
                spendingRange.commitNow();
              }}
              onKeyDown={() => setIsAdjustingSpending(true)}
              onKeyUp={() => {
                setIsAdjustingSpending(false);
                spendingRange.commitNow();
              }}
              onChange={(event) => spendingRange.updateDraft(Number(event.target.value))}
              className="daily-spending-range"
              style={{
                '--daily-progress': `${(spendingRange.draftValue / sliderMax) * 100}%`,
                '--reserve-stop': `${(reserveThreshold / sliderMax) * 100}%`,
                '--break-even-stop': `${(breakEvenThreshold / sliderMax) * 100}%`
              } as CSSProperties}
            />

            <div className="daily-spending-thresholds">
              <div><span>Reserve</span><strong>{currency(reserveThreshold, 'USD', hidden)} / day</strong></div>
              <div><span>Break-even</span><strong>{currency(breakEvenThreshold, 'USD', hidden)} / day</strong></div>
              <div><span>Predicted</span><strong>{currency(modelPrediction, 'USD', hidden)} / day</strong></div>
            </div>
            <p className="daily-spending-advice"><Info size={15} /> {spendingMessage}</p>
          </div>

          <div className="forecast-chart-stage">
            <CashForecastChart
              scenario={scenario}
              interactive
              compare={false}
              data={forecast.points}
              markers={forecast.markers}
              hidden={hidden}
              animate={!isAdjustingSpending}
            />

            <div className="forecast-legend-row">
              <span><i className={`legend-line ${scenario}`} /> {SCENARIOS.find((item) => item.id === scenario)?.label}</span>
              {scenario === 'expected' && <span><i className="legend-band" /> Confidence range</span>}
              {includePredictedSpending && <span><i className="legend-spending" /> Everyday spending</span>}
            </div>
          </div>

          <div className="forecast-explanation">
            <Info size={17} />
            <p>{riskCopy(currentRisk)} Everyday spending is shown separately from known payments, and now follows the daily amount selected above.</p>
          </div>
        </div>

        <aside className="forecast-side-stack">
          <div className={`card forecast-health-card risk-edge-${currentRisk}`}>
            <div className="forecast-health-topline">
              <span className="eyebrow">Selected scenario</span>
              <StatusChip risk={currentRisk} />
            </div>
            <div className="forecast-health-scenario">
              <strong>{SCENARIOS.find((item) => item.id === scenario)?.label}</strong>
              <span>forecast</span>
            </div>
            <div className="forecast-health-summary">
              <h2>{currentRisk === 'severe' ? 'Cash buffer is at risk' : currentRisk === 'material' ? 'Reserve will be used' : currentRisk === 'cost' ? 'Cash flexibility is limited' : 'Required cash stays protected'}</h2>
              <p>{riskCopy(currentRisk)}</p>
            </div>
            <div className="shortfall-facts">
              <div><span>Lowest balance</span><strong>{currency(lowest.amount, 'USD', hidden)}</strong></div>
              <div><span>Projected on</span><strong>{lowest.date}</strong></div>
            </div>
            <div className="forecast-confidence-block">
              <div><span>Model confidence</span><strong>{forecast.forecastConfidence}%</strong></div>
              <div className="confidence-meter" role="progressbar" aria-label="Forecast confidence" aria-valuemin={0} aria-valuemax={100} aria-valuenow={forecast.forecastConfidence}>
                <span style={{ width: `${forecast.forecastConfidence}%` }} />
              </div>
            </div>
            <Link href="/plan/" className="button button-primary">Optimize payment order</Link>
          </div>

          <div className="card scenario-rules forecast-assumptions-card" id="forecast-assumptions">
            <span className="eyebrow">Live assumptions</span>
            <h2>What the engine includes</h2>
            <label className="forecast-toggle-row">
              <span><Sparkles size={16} /><span><strong>Predicted everyday spending</strong><small>Weekday regression and selected pace</small></span></span>
              <input type="checkbox" checked={includePredictedSpending} onChange={(event) => setIncludePredictedSpending(event.target.checked)} />
            </label>
            <label className="forecast-toggle-row">
              <span><BriefcaseBusiness size={16} /><span><strong>Company expenses</strong><small>Temporary cash outflows</small></span></span>
              <input type="checkbox" checked={includeCompanyExpenses} onChange={(event) => setIncludeCompanyExpenses(event.target.checked)} />
            </label>
            <label className="forecast-toggle-row">
              <span><ReceiptText size={16} /><span><strong>Expected reimbursements</strong><small>Included at full value</small></span></span>
              <input type="checkbox" checked={includeReimbursements} disabled={!includeCompanyExpenses} onChange={(event) => setIncludeReimbursements(event.target.checked)} />
            </label>
          </div>
        </aside>
      </section>

      <section className="card forecast-decomposition-card">
        <div className="card-heading-row">
          <div><span className="eyebrow">Model decomposition</span><h2>What drives the cash curve</h2><p>Weekly inflows and outflows separated into explainable components.</p></div>
          <StatusChip risk="flexible" label={`${forecast.events.length} modeled events`} small />
        </div>
        <ForecastDecompositionChart forecast={forecast} />
      </section>

      <section className="forecast-intelligence-grid">
        <div className="card spending-model-card" id="everyday-spending">
          <div className="card-heading-row">
            <div><span className="eyebrow">Spending pattern</span><h2>Why the prediction changes by day</h2></div>
            <span className="model-score"><TrendingUp size={15} /> R² {forecast.model.rSquared.toFixed(2)}</span>
          </div>
          <p className="spending-model-description">The model learns a weekday pattern, a gradual trend, and month-end behavior. The slider above scales this pattern without making every day identical.</p>
          <div className="weekday-bars" aria-label="Predicted spending by weekday">
            {forecast.model.weekdayAverages.map((item) => (
              <div key={item.day} className="weekday-bar-item">
                <span>{currency(item.amount, 'USD', hidden)}</span>
                <div className="weekday-bar-track"><i style={{ height: `${Math.max(16, (item.amount / weekdayMax) * 100)}%` }} /></div>
                <strong>{item.day}</strong>
              </div>
            ))}
          </div>
          <div className="model-facts">
            <div><span>Predicted average</span><strong>{currency(forecast.model.predictedDailyAverage, 'USD', hidden)}</strong></div>
            <div><span>Selected average</span><strong>{currency(selectedSpending, 'USD', hidden)}</strong></div>
            <div><span>Typical error</span><strong>±{currency(forecast.model.residualStd, 'USD', hidden)}</strong></div>
          </div>
        </div>

        <div className="card company-expense-card">
          <div className="card-heading-row">
            <div><span className="eyebrow">Company cash bridge</span><h2>Expenses and reimbursements</h2></div>
            <button className="button button-secondary compact-button" onClick={() => setShowExpenseForm((value) => !value)}>
              {showExpenseForm ? <X size={16} /> : <Plus size={16} />} {showExpenseForm ? 'Close' : 'Add expense'}
            </button>
          </div>
          <p>Company expenses reduce cash immediately. Their expected reimbursements are included at full value unless you turn them off.</p>

          {showExpenseForm && (
            <form className="company-expense-form" onSubmit={addCompanyExpense}>
              <label><span>Description</span><input value={expenseForm.label} onChange={(event) => setExpenseForm({ ...expenseForm, label: event.target.value })} /></label>
              <label><span>Amount</span><input type="number" min="0.01" step="0.01" value={expenseForm.amount} onChange={(event) => setExpenseForm({ ...expenseForm, amount: event.target.value })} /></label>
              <label><span>Expense date</span><input type="date" value={expenseForm.expenseDate} onChange={(event) => setExpenseForm({ ...expenseForm, expenseDate: event.target.value })} /></label>
              <label><span>Reimbursement date</span><input type="date" value={expenseForm.reimbursementDate} onChange={(event) => setExpenseForm({ ...expenseForm, reimbursementDate: event.target.value })} /></label>
              <label><span>Source</span><input value={expenseForm.source} onChange={(event) => setExpenseForm({ ...expenseForm, source: event.target.value })} /></label>
              <button className="button button-primary" type="submit">Add to forecast</button>
            </form>
          )}

          <div className="company-expense-list">
            {companyExpenses.map((expense) => (
              <div className="company-expense-row" key={expense.id}>
                <span className="company-expense-icon"><BriefcaseBusiness size={17} /></span>
                <div><strong>{expense.label}</strong><small>{expense.source} · spent {new Date(`${expense.expenseDate}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })}</small></div>
                <div><strong>{currency(expense.amount, 'USD', hidden)}</strong><small>Expected back {new Date(`${expense.reimbursementDate}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })}</small></div>
                <button aria-label={`Remove ${expense.label}`} onClick={() => setCompanyExpenses((current) => current.filter((item) => item.id !== expense.id))}><X size={15} /></button>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="card event-timeline-card forecast-event-card">
        <div className="card-heading-row">
          <div><span className="eyebrow">What changes the forecast</span><h2>Upcoming cash events</h2></div>
          <CalendarDays size={20} className="brand-icon" />
        </div>
        <div className="event-list">
          {visibleEvents.map((event) => (
            <div className="event-row" key={event.id}>
              <span className="event-date">{new Date(`${event.date}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })}</span>
              <span className={`event-direction ${(event.displayAmount ?? event.amount) > 0 ? 'positive' : 'negative'}`}>{(event.displayAmount ?? event.amount) > 0 ? <ArrowUpRight size={17} /> : <ArrowDownRight size={17} />}</span>
              <span className="event-copy"><strong>{event.label}</strong><small>{event.category} · {event.confidence}</small></span>
              <strong className={(event.displayAmount ?? event.amount) > 0 ? 'positive-text' : ''}>{(event.displayAmount ?? event.amount) > 0 ? '+' : ''}{currency(event.displayAmount ?? event.amount, 'USD', hidden)}</strong>
              <StatusChip risk={event.risk} small />
            </div>
          ))}
        </div>
      </section>

      <section className={`formula-card card ${showCalculation ? 'expanded' : ''}`}>
        <Wallet size={22} />
        <div>
          <span className="eyebrow">Safe to spend</span>
          <h2>How {currency(forecast.safeToSpend, 'USD', hidden)} is calculated</h2>
          <p>Cash available now, minus reserve, known outflows, and selected everyday spending before the next confirmed salary.</p>
          {showCalculation && (
            <div className="safe-spend-calculation">
              <span>Current checking <strong>{currency(forecast.currentBalance, 'USD', hidden)}</strong></span>
              <span>Required before salary <strong>−{currency(requiredBeforeIncome, 'USD', hidden)}</strong></span>
              <span>Everyday spending <strong>−{currency(dailyBeforeIncome, 'USD', hidden)}</strong></span>
              <span>Protected reserve <strong>−{currency(forecast.reserve, 'USD', hidden)}</strong></span>
              <span className="calculation-result">Safe to spend <strong>{currency(forecast.safeToSpend, 'USD', hidden)}</strong></span>
            </div>
          )}
        </div>
        <button className="button button-secondary" onClick={() => setShowCalculation((value) => !value)}>
          {showCalculation ? 'Hide calculation' : 'View calculation'} <ChevronDown size={16} className={showCalculation ? 'rotate-180' : ''} />
        </button>
      </section>
      <PlannedExpenseDialog open={showPlannedExpense} onClose={() => setShowPlannedExpense(false)} />
    </div>
  );
}

