'use client';

import { useMemo, useState, type CSSProperties } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import {
  ArrowDown,
  Check,
  ChevronDown,
  Gauge,
  Info,
  Plus,
  RefreshCcw,
  Scale,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Target,
  WalletCards
} from 'lucide-react';
import { useBalancePrivacy } from '@/components/AppShell';
import { InstitutionMark, PageHeader, StatusChip } from '@/components/ui';
import { PlannedExpenseDialog } from '@/components/PlannedExpenseDialog';
import { usePlanningModel } from '@/components/ModelContext';
import { cashPosition, currency, obligations, utilization, type RiskLevel } from '@/data/mock';
import { buildForecast, defaultForecast } from '@/lib/forecast';
import { accountLabel, getPlanningAccount, projectedCardPaymentDate, type PlannedExpense } from '@/lib/planning';

type Objective = 'cash' | 'balanced' | 'credit';
type PaymentId = 'rent' | 'parking' | 'lendbuzz' | 'insurance' | 'amex' | 'chase' | 'spotify';
type Payments = Record<PaymentId, number>;

type PlannerItem = {
  id: PaymentId;
  name: string;
  institution: string;
  tone: string;
  date: string;
  category: string;
  full: number;
  minimum: number;
  target?: number;
  essential: boolean;
  consequence: string;
  presets: { label: string; value: number }[];
};

const OBJECTIVES: { id: Objective; label: string; description: string; icon: typeof WalletCards }[] = [
  {
    id: 'cash',
    label: 'Cash flow',
    description: 'Preserve liquidity while keeping required payments current.',
    icon: WalletCards
  },
  {
    id: 'balanced',
    label: 'Balanced',
    description: 'Protect essentials, preserve a reserve, and improve revolving credit.',
    icon: Scale
  },
  {
    id: 'credit',
    label: 'Credit score',
    description: 'Prioritize payment history and lower reported revolving utilization.',
    icon: Target
  }
];

const ITEMS: PlannerItem[] = [
  {
    id: 'rent',
    name: 'Rent',
    institution: 'Building management',
    tone: 'slate',
    date: 'Aug 1',
    category: 'Housing',
    full: 1487.5,
    minimum: 1487.5,
    essential: true,
    consequence: 'Underfunding rent creates the most serious housing consequence in this plan.',
    presets: [
      { label: 'Skip', value: 0 },
      { label: 'Pay in full', value: 1487.5 }
    ]
  },
  {
    id: 'parking',
    name: 'Parking',
    institution: 'Building management',
    tone: 'slate',
    date: 'Aug 1',
    category: 'Parking',
    full: 250,
    minimum: 250,
    essential: false,
    consequence: 'Underfunding parking may create a fee or access issue, but it does not carry the same housing consequence as rent.',
    presets: [
      { label: 'Skip', value: 0 },
      { label: 'Pay in full', value: 250 }
    ]
  },
  {
    id: 'lendbuzz',
    name: 'Lendbuzz auto loan',
    institution: 'Lendbuzz',
    tone: 'green',
    date: 'Jul 20',
    category: 'Secured loan',
    full: 480.2,
    minimum: 480.2,
    essential: true,
    consequence: 'A missed secured-loan payment can create fees, credit damage, and vehicle risk.',
    presets: [
      { label: 'Skip', value: 0 },
      { label: 'Required', value: 480.2 }
    ]
  },
  {
    id: 'insurance',
    name: 'Auto insurance',
    institution: 'Insurance',
    tone: 'blue',
    date: 'Jul 28',
    category: 'Insurance',
    full: 162.01,
    minimum: 162.01,
    essential: true,
    consequence: 'A lapse could leave the vehicle uninsured and expose you to legal and financial risk.',
    presets: [
      { label: 'Skip', value: 0 },
      { label: 'Pay in full', value: 162.01 }
    ]
  },
  {
    id: 'amex',
    name: 'Amex Gold statement',
    institution: 'Amex',
    tone: 'blue',
    date: 'Jul 18',
    category: 'Charge card',
    full: 639.42,
    minimum: 35,
    target: 300,
    essential: false,
    consequence: 'Paying below the required amount can create late-payment risk. The card is excluded from revolving utilization.',
    presets: [
      { label: 'Skip', value: 0 },
      { label: 'Minimum', value: 35 },
      { label: 'Balanced', value: 300 },
      { label: 'Full', value: 639.42 }
    ]
  },
  {
    id: 'chase',
    name: 'Chase Freedom',
    institution: 'Chase',
    tone: 'blue',
    date: 'Jul 24',
    category: 'Credit card',
    full: 371,
    minimum: 35,
    target: 126,
    essential: false,
    consequence: 'Pay at least the minimum to protect payment history. Paying $56 or more returns utilization below 9%.',
    presets: [
      { label: 'Skip', value: 0 },
      { label: 'Minimum', value: 35 },
      { label: 'Below 9%', value: 56 },
      { label: 'Balanced', value: 126 },
      { label: 'Full', value: 371 }
    ]
  },
  {
    id: 'spotify',
    name: 'Spotify',
    institution: 'Spotify',
    tone: 'green',
    date: 'Jul 21',
    category: 'Subscription',
    full: 11.99,
    minimum: 0,
    essential: false,
    consequence: 'Skipping this payment is financially flexible, but the service may stop or require cancellation.',
    presets: [
      { label: 'Skip', value: 0 },
      { label: 'Renew', value: 11.99 }
    ]
  }
];

const RECOMMENDATIONS: Record<Objective, Payments> = {
  cash: {
    rent: 1487.5,
    parking: 250,
    lendbuzz: 480.2,
    insurance: 162.01,
    amex: 35,
    chase: 35,
    spotify: 0
  },
  balanced: {
    rent: 1487.5,
    parking: 250,
    lendbuzz: 480.2,
    insurance: 162.01,
    amex: 300,
    chase: 126,
    spotify: 11.99
  },
  credit: {
    rent: 1487.5,
    parking: 250,
    lendbuzz: 480.2,
    insurance: 162.01,
    amex: 639.42,
    chase: 371,
    spotify: 11.99
  }
};

const MODEL_DAILY_SPENDING = Math.round(defaultForecast.model.predictedDailyAverage);
const BASE_SPENDING_THROUGH_RENT = defaultForecast.points
  .filter((point) => point.dateISO <= '2026-08-01')
  .reduce((sum, point) => sum + point.predictedSpend, 0);
const SALARY = 3337.42;



type ObjectiveAdvice = {
  objective: Objective;
  risk: RiskLevel;
  title: string;
  explanation: string;
  reasons: string[];
  lowest: number;
  essentialTotal: number;
};

function getObjectiveAdvice(dailySpendingAverage: number, plannedExpenses: PlannedExpense[] = []): ObjectiveAdvice {
  const forecast = buildForecast({ dailySpendingAverage, plannedExpenses });
  const lowest = forecast.lowest.expected.amount;
  const essentialTotal = obligations
    .filter((item) => ['rent', 'loan', 'insurance'].includes(item.type))
    .reduce((sum, item) => sum + item.amount, 0);
  const utilizationGap = utilization.overall - utilization.target;

  if (lowest < 0) {
    return {
      objective: 'cash',
      risk: 'material',
      title: 'Prioritize cash flow first',
      explanation: 'The expected forecast crosses below $0, so protecting essential payments and minimum card payments is more valuable than aggressive card payoff right now.',
      reasons: [
        `Expected low point: ${currency(lowest)}`,
        `Essential payments ahead: ${currency(essentialTotal)}`,
        `Credit utilization is only ${utilizationGap.toFixed(1)} points above target`
      ],
      lowest,
      essentialTotal
    };
  }

  if (lowest < cashPosition.reserve || utilizationGap > 3) {
    return {
      objective: 'balanced',
      risk: 'flexible',
      title: 'Use the balanced priority',
      explanation: 'Liquidity is tight but not negative. Protect the reserve and required payments, then use remaining cash to reduce revolving utilization.',
      reasons: [
        `Expected low point: ${currency(lowest)}`,
        `Protected reserve: ${currency(cashPosition.reserve)}`,
        `Revolving utilization: ${utilization.overall.toFixed(1)}%`
      ],
      lowest,
      essentialTotal
    };
  }

  if (utilization.overall > utilization.target) {
    return {
      objective: 'credit',
      risk: 'cost',
      title: 'Credit optimization is affordable',
      explanation: 'The cash reserve remains protected, so additional card payoff can reduce reported utilization without putting essential obligations at risk.',
      reasons: [
        `Expected low point: ${currency(lowest)}`,
        `Cash remains above the ${currency(cashPosition.reserve)} reserve`,
        `Revolving utilization: ${utilization.overall.toFixed(1)}%`
      ],
      lowest,
      essentialTotal
    };
  }

  return {
    objective: 'balanced',
    risk: 'protected',
    title: 'Stay balanced',
    explanation: 'Cash and credit are both within target. Keep essentials funded and avoid using liquidity where it does not improve the outcome.',
    reasons: [
      `Expected low point: ${currency(lowest)}`,
      `Revolving utilization: ${utilization.overall.toFixed(1)}%`,
      `Essential payments ahead: ${currency(essentialTotal)}`
    ],
    lowest,
    essentialTotal
  };
}

const DEFAULT_ADVICE = getObjectiveAdvice(MODEL_DAILY_SPENDING);

function clampPayment(item: PlannerItem, value: number) {
  if (!Number.isFinite(value)) return 0;
  return Math.min(item.full, Math.max(0, Math.round(value * 100) / 100));
}

function getProjection(payments: Payments, dailySpendingAverage: number) {
  let balance = cashPosition.checking;
  const spendingScale = (BASE_SPENDING_THROUGH_RENT / 2840) * Math.max(0, dailySpendingAverage) / Math.max(1, MODEL_DAILY_SPENDING);
  let lowest = balance;

  const steps = [
    { date: 'Jul 15', label: 'Today', delta: 0 },
    { date: 'Jul 18', label: 'Amex', delta: -(420 * spendingScale) - payments.amex },
    { date: 'Jul 20', label: 'Lendbuzz', delta: -(360 * spendingScale) - payments.lendbuzz },
    { date: 'Jul 21', label: 'Spotify', delta: -(120 * spendingScale) - payments.spotify },
    { date: 'Jul 22', label: 'Salary', delta: SALARY },
    { date: 'Jul 24', label: 'Chase', delta: -(720 * spendingScale) - payments.chase },
    { date: 'Jul 28', label: 'Insurance', delta: -(740 * spendingScale) - payments.insurance },
    { date: 'Aug 1', label: 'Housing', delta: -(480 * spendingScale) - payments.rent - payments.parking }
  ];

  const data = steps.map((step) => {
    balance += step.delta;
    lowest = Math.min(lowest, balance);
    return {
      date: step.date,
      label: step.label,
      balance: Math.round(balance),
      reserve: cashPosition.reserve
    };
  });

  return { data, lowest: Math.round(lowest * 100) / 100, ending: Math.round(balance * 100) / 100 };
}

function getPlanStatus(payments: Payments, lowest: number, utilization: number): { risk: RiskLevel; title: string; explanation: string } {
  const essentialShortfall = ITEMS.some((item) => item.essential && payments[item.id] < item.minimum);
  const requiredCardShortfall = payments.amex < 35 || payments.chase < 35;

  if (essentialShortfall || lowest < 0) {
    return {
      risk: 'severe',
      title: 'Essential obligation at risk',
      explanation: 'This plan leaves an essential payment underfunded or projects a negative checking balance.'
    };
  }

  if (requiredCardShortfall || lowest < cashPosition.reserve) {
    return {
      risk: 'material',
      title: 'Material tradeoff',
      explanation: requiredCardShortfall
        ? 'At least one required card payment is below its minimum.'
        : `The plan falls below your ${currency(cashPosition.reserve)} protected reserve.`
    };
  }

  if (utilization > 9 || payments.amex < ITEMS.find((item) => item.id === 'amex')!.full) {
    return {
      risk: 'flexible',
      title: 'Current with manageable cost',
      explanation: 'Required payments are protected, but some card balance or utilization remains.'
    };
  }

  return {
    risk: 'protected',
    title: 'Protected plan',
    explanation: 'Essential obligations, payment history, reserve, and revolving utilization are protected.'
  };
}

function orderForObjective(objective: Objective) {
  const base: Record<PaymentId, number> = {
    rent: 100,
    parking: 54,
    lendbuzz: 96,
    insurance: 92,
    amex: 70,
    chase: 68,
    spotify: 20
  };

  if (objective === 'cash') {
    base.amex = 66;
    base.chase = 64;
    base.parking = 42;
    base.spotify = 8;
  }

  if (objective === 'credit') {
    base.chase = 94;
    base.amex = 88;
    base.insurance = 90;
  }

  return [...ITEMS].sort((a, b) => base[b.id] - base[a.id]);
}

function compactAxisMoney(value: number) {
  if (!Number.isFinite(value)) return '—';
  const sign = value < 0 ? '−' : '';
  const absolute = Math.abs(value);
  if (absolute >= 1000) return `${sign}$${Math.round(absolute / 100) / 10}k`;
  return `${sign}$${Math.round(absolute)}`;
}

function PlanTooltip({ active, payload, label, hidden }: { active?: boolean; payload?: Array<{ value?: number; payload?: { label?: string } }>; label?: string; hidden: boolean }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="plan-chart-tooltip">
      <span>{payload[0]?.payload?.label ?? label}</span>
      <strong>{currency(Number(payload[0]?.value ?? 0), 'USD', hidden)}</strong>
      <small>{label}</small>
    </div>
  );
}

export function PlannerContent() {
  const { dailySpendingAverage, plannedExpenses, removePlannedExpense } = usePlanningModel();
  const [objective, setObjective] = useState<Objective>(DEFAULT_ADVICE.objective);
  const [payments, setPayments] = useState<Payments>(RECOMMENDATIONS[DEFAULT_ADVICE.objective]);
  const [expanded, setExpanded] = useState<PaymentId | null>('chase');
  const [showPlannedExpense, setShowPlannedExpense] = useState(false);
  const { hidden } = useBalancePrivacy();

  const advice = useMemo(() => getObjectiveAdvice(dailySpendingAverage, plannedExpenses), [dailySpendingAverage, plannedExpenses]);
  const objectiveIndex = OBJECTIVES.findIndex((item) => item.id === objective);
  const objectiveDefinition = OBJECTIVES[objectiveIndex];
  const projection = useMemo(() => getProjection(payments, dailySpendingAverage), [payments, dailySpendingAverage]);
  const chaseUtilization = Math.max(0, ((371 - payments.chase) / 3500) * 100);
  const status = getPlanStatus(payments, projection.lowest, chaseUtilization);
  const totalPlanned = Object.values(payments).reduce((sum, value) => sum + value, 0);
  const recommended = RECOMMENDATIONS[objective];
  const order = orderForObjective(objective);
  const isSuggestedPlan = ITEMS.every((item) => Math.abs(payments[item.id] - recommended[item.id]) < 0.01);

  const setObjectiveAndPlan = (next: Objective) => {
    setObjective(next);
    setPayments(RECOMMENDATIONS[next]);
  };

  const setPayment = (item: PlannerItem, value: number) => {
    setPayments((current) => ({ ...current, [item.id]: clampPayment(item, value) }));
  };

  const creditImpact = payments.chase < 35
    ? 'Payment history at risk'
    : chaseUtilization <= 9
      ? `Utilization ${chaseUtilization.toFixed(1)}%`
      : `Utilization ${chaseUtilization.toFixed(1)}%, above target`;

  return (
    <div className="page-stack planner-v05-page">
      <PageHeader
        title="Plan"
        description="Optimize all upcoming payments and planned decisions against liquidity, consequences, and credit objectives."
      >
        <button type="button" className="button button-primary" onClick={() => setShowPlannedExpense(true)}><Plus size={16} /> Plan an expense</button>
        <button
          className="button button-secondary"
          onClick={() => setPayments(RECOMMENDATIONS[objective])}
          disabled={isSuggestedPlan}
        >
          <RefreshCcw size={16} /> Reset suggestion
        </button>
      </PageHeader>

      <section className={`card planner-advice-card risk-edge-${advice.risk}`}>
        <div className="planner-advice-main">
          <span className="eyebrow">Ante Delta advice</span>
          <div className="planner-advice-title">
            <StatusChip risk={advice.risk} label={`${OBJECTIVES.find((item) => item.id === advice.objective)?.label} suggested`} />
            <h2>{advice.title}</h2>
          </div>
          <p>{advice.explanation}</p>
          <div className="planner-advice-reasons">
            {advice.reasons.map((reason) => <span key={reason}><Check size={13} /> {reason}</span>)}
          </div>
        </div>
        <button
          className="button button-primary"
          disabled={objective === advice.objective && ITEMS.every((item) => Math.abs(payments[item.id] - RECOMMENDATIONS[advice.objective][item.id]) < 0.01)}
          onClick={() => setObjectiveAndPlan(advice.objective)}
        >
          <Sparkles size={16} /> Apply suggestion
        </button>
      </section>

      <section className="card objective-card">
        <div className="objective-copy">
          <span className="eyebrow">Optimization priority</span>
          <div className="objective-title-row">
            <objectiveDefinition.icon size={23} />
            <div>
              <h2>{objectiveDefinition.label}</h2>
              <p>{objectiveDefinition.description}</p>
            </div>
          </div>

          <div className="objective-control">
            <input
              aria-label="Optimization priority"
              type="range"
              min="0"
              max="2"
              step="1"
              value={objectiveIndex}
              onChange={(event) => setObjectiveAndPlan(OBJECTIVES[Number(event.target.value)].id)}
              className="objective-range"
              style={{ '--objective-progress': `${objectiveIndex * 50}%` } as CSSProperties}
            />
            <div className="objective-labels">
              {OBJECTIVES.map((item) => (
                <button
                  key={item.id}
                  className={objective === item.id ? 'active' : ''}
                  onClick={() => setObjectiveAndPlan(item.id)}
                >
                  <span>{item.label}</span>{advice.objective === item.id && <small>Suggested</small>}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className={`plan-status-summary risk-${status.risk}`}>
          <div className="plan-status-heading">
            <StatusChip risk={status.risk} />
            {isSuggestedPlan && <span className="suggested-plan-label"><Sparkles size={13} /> Suggested plan</span>}
          </div>
          <strong>{status.title}</strong>
          <p>{status.explanation}</p>
          <div className="plan-status-metrics">
            <div>
              <span>Lowest projected balance</span>
              <strong>{currency(projection.lowest, 'USD', hidden)}</strong>
            </div>
            <div>
              <span>Credit impact</span>
              <strong>{creditImpact}</strong>
            </div>
          </div>
        </div>
      </section>

      <section className="planner-v05-grid">
        <div className="card combined-plan-card">
          <div className="card-heading-row">
            <div>
              <span className="eyebrow">Combined choices</span>
              <h2>One plan for every obligation</h2>
              <p>Adjust any payment. The forecast and recommendation update together.</p>
            </div>
            <div className="combined-plan-total">
              <span>Total planned</span>
              <strong>{currency(totalPlanned, 'USD', hidden)}</strong>
            </div>
          </div>

          <div className="payment-composer-list">
            {ITEMS.map((item) => {
              const isExpanded = expanded === item.id;
              const matchesSuggestion = Math.abs(payments[item.id] - recommended[item.id]) < 0.01;
              const belowMinimum = item.minimum > 0 && payments[item.id] < item.minimum;

              return (
                <div key={item.id} className={`payment-composer-row ${isExpanded ? 'expanded' : ''} ${belowMinimum ? 'underfunded' : ''}`}>
                  <button className="payment-composer-main" onClick={() => setExpanded(isExpanded ? null : item.id)}>
                    <InstitutionMark name={item.institution} tone={item.tone} size="normal" />
                    <span className="payment-composer-name">
                      <strong>{item.name}</strong>
                      <small>{item.date} · {item.category}</small>
                    </span>
                    <span className="payment-composer-status">
                      {matchesSuggestion && <span><Check size={12} /> Suggested</span>}
                      {belowMinimum && <span className="underfunded-label">Underfunded</span>}
                    </span>
                    <label className="payment-amount-control" onClick={(event) => event.stopPropagation()}>
                      <span>$</span>
                      <input
                        aria-label={`${item.name} payment amount`}
                        type="number"
                        min="0"
                        max={item.full}
                        step="0.01"
                        value={payments[item.id]}
                        onChange={(event) => setPayment(item, Number(event.target.value))}
                      />
                    </label>
                    <ChevronDown className={isExpanded ? 'rotated' : ''} size={18} />
                  </button>

                  {isExpanded && (
                    <div className="payment-composer-detail">
                      <div className="payment-presets">
                        {item.presets.map((preset) => (
                          <button
                            key={`${item.id}-${preset.label}`}
                            className={Math.abs(payments[item.id] - preset.value) < 0.01 ? 'active' : ''}
                            onClick={() => setPayment(item, preset.value)}
                          >
                            <span>{preset.label}</span>
                            <strong>{currency(preset.value, 'USD', hidden)}</strong>
                          </button>
                        ))}
                      </div>
                      <div className="payment-consequence-note">
                        <Info size={16} />
                        <span>{item.consequence}</span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="card plan-projection-card">
          <div className="card-heading-row">
            <div>
              <span className="eyebrow">Projected outcome</span>
              <h2>Checking balance through rent</h2>
              <p>Includes salary and about {currency(dailySpendingAverage)} per day of everyday spending selected in the forecast.</p>
            </div>
            <span className="confidence-label"><ShieldCheck size={13} /> Prototype model</span>
          </div>

          <div className="plan-chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={projection.data} accessibilityLayer={false} margin={{ top: 12, right: 14, left: 0, bottom: 2 }}>
                <defs>
                  <linearGradient id="planBalanceGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2f62e8" stopOpacity={0.22} />
                    <stop offset="100%" stopColor="#2f62e8" stopOpacity={0.015} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="#eeeae4" strokeDasharray="3 5" />
                <XAxis dataKey="date" tickLine={false} axisLine={false} tick={{ fill: '#7b7770', fontSize: 11 }} />
                <YAxis width={58} tickLine={false} axisLine={false} tickMargin={8} tick={{ fill: '#7b7770', fontSize: 10 }} tickFormatter={compactAxisMoney} />
                <Tooltip content={<PlanTooltip hidden={hidden} />} cursor={{ stroke: '#9cb5f8', strokeDasharray: '3 4' }} />
                <ReferenceLine y={cashPosition.reserve} stroke="#c68a00" strokeDasharray="5 5" label={{ value: 'Reserve', fill: '#7a5500', fontSize: 10, position: 'insideTopRight' }} />
                <Area type="monotone" dataKey="balance" stroke="#2f62e8" strokeWidth={2.5} fill="url(#planBalanceGradient)" activeDot={{ r: 6, strokeWidth: 3, fill: '#fff', stroke: '#2f62e8' }} animationDuration={420} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="projection-summary-grid">
            <div>
              <span>Ends Aug 1</span>
              <strong>{currency(projection.ending, 'USD', hidden)}</strong>
            </div>
            <div>
              <span>Protected reserve</span>
              <strong>{currency(cashPosition.reserve, 'USD', hidden)}</strong>
            </div>
            <div>
              <span>Planned payments</span>
              <strong>{currency(totalPlanned, 'USD', hidden)}</strong>
            </div>
          </div>
        </div>
      </section>

      <section className="planner-v1-grid">
        <div className="card scenario-comparison-card">
          <div className="card-heading-row">
            <div><span className="eyebrow">Decision comparison</span><h2>Three optimization outcomes</h2><p>Compare the tradeoff before choosing the priority used by the payment engine.</p></div>
            <StatusChip risk={status.risk} label={`${objectiveDefinition.label} selected`} small />
          </div>
          <div className="scenario-comparison-table">
            {OBJECTIVES.map((candidate) => {
              const candidateProjection = getProjection(RECOMMENDATIONS[candidate.id], dailySpendingAverage);
              const candidateUtilization = Math.max(0, ((371 - RECOMMENDATIONS[candidate.id].chase) / 3500) * 100);
              const candidateStatus = getPlanStatus(RECOMMENDATIONS[candidate.id], candidateProjection.lowest, candidateUtilization);
              return (
                <button type="button" key={candidate.id} className={`scenario-comparison-row ${objective === candidate.id ? 'selected' : ''}`} onClick={() => setObjectiveAndPlan(candidate.id)}>
                  <span><candidate.icon size={17} /><strong>{candidate.label}</strong></span>
                  <span><small>Lowest cash</small><strong>{currency(candidateProjection.lowest, 'USD', hidden)}</strong></span>
                  <span><small>Utilization</small><strong>{candidateUtilization.toFixed(1)}%</strong></span>
                  <StatusChip risk={candidateStatus.risk} label={candidateStatus.title} small />
                </button>
              );
            })}
          </div>
        </div>

        <div className="card planned-decisions-card">
          <div className="card-heading-row">
            <div><span className="eyebrow">Planned decisions</span><h2>Expenses tested before purchase</h2><p>Card purchases affect credit now and checking cash on the projected payment date.</p></div>
            <button type="button" className="button button-secondary compact-button" onClick={() => setShowPlannedExpense(true)}><Plus size={16} /> Add</button>
          </div>
          {plannedExpenses.length ? (
            <div className="planned-decision-list">
              {plannedExpenses.filter((expense) => expense.status !== 'cancelled').map((expense) => {
                const account = getPlanningAccount(expense.accountId);
                const cashDate = projectedCardPaymentDate(expense.purchaseDate, account);
                return (
                  <div className="planned-decision-row" key={expense.id}>
                    <InstitutionMark name={account.institution} tone={account.institution === 'Amex' ? 'blue' : 'slate'} size="small" />
                    <div><strong>{expense.name}</strong><small>{accountLabel(expense.accountId)} · purchase {expense.purchaseDate}</small></div>
                    <div><strong>{currency(expense.amount, expense.currency, hidden)}</strong><small>Cash impact {cashDate}</small></div>
                    <button type="button" className="text-button destructive-text" onClick={() => removePlannedExpense(expense.id)}>Remove</button>
                  </div>
                );
              })}
            </div>
          ) : (
            <button type="button" className="planned-empty-state" onClick={() => setShowPlannedExpense(true)}><Sparkles size={20} /><span><strong>Test a future purchase</strong><small>Choose amount, date, and payment method to see the optimized cash path.</small></span></button>
          )}
        </div>
      </section>

      <section className="card dynamic-order-card">
        <div className="card-heading-row">
          <div>
            <span className="eyebrow">Suggested order</span>
            <h2>{objectiveDefinition.label} payment sequence</h2>
            <p>The order changes with your optimization priority. Essential obligations remain protected.</p>
          </div>
          <SlidersHorizontal size={20} className="brand-icon" />
        </div>

        <ol className="dynamic-order-list">
          {order.map((item, index) => (
            <li key={item.id}>
              <span className="order-number">{index + 1}</span>
              <InstitutionMark name={item.institution} tone={item.tone} size="small" />
              <div>
                <strong>{item.name}</strong>
                <small>{item.category} · {item.date}</small>
              </div>
              <span className="order-amount">{currency(payments[item.id], 'USD', hidden)}</span>

            </li>
          ))}
        </ol>

        <div className="order-explanation">
          <Gauge size={18} />
          <span>
            {objective === advice.objective && <strong>Recommended from current data. </strong>}
            {objective === 'cash' && 'Required minimums are paid, while extra card payoff is deferred to preserve liquidity.'}
            {objective === 'balanced' && 'Housing, transportation, and insurance are protected before moderate card paydown.'}
            {objective === 'credit' && 'Revolving utilization and full card payment move earlier, even though the checking reserve becomes tighter.'}
          </span>
          <ArrowDown size={15} />
        </div>
      </section>
      <PlannedExpenseDialog open={showPlannedExpense} onClose={() => setShowPlannedExpense(false)} />
    </div>
  );
}

