import type { RiskLevel } from '@/data/mock';
import { expenseRisk, getPlanningAccount, projectedCardPaymentDate, type PlannedExpense } from '@/lib/planning';

export type ForecastScenario = 'expected' | 'conservative' | 'confirmed';
export type ForecastHorizon = 'smart' | '30' | '60' | '90';
export type ForecastConfidence = 'confirmed' | 'expected' | 'predicted';

export type CompanyExpense = {
  id: string;
  label: string;
  amount: number;
  expenseDate: string;
  reimbursementDate: string;
  source: string;
};

export type ForecastEvent = {
  id: string;
  date: string;
  label: string;
  category: string;
  amount: number;
  confidence: ForecastConfidence;
  risk: RiskLevel;
  route?: string;
  companyExpenseId?: string;
  plannedExpenseId?: string;
  displayAmount?: number;
  conservativeAmount?: number;
  paymentMethod?: string;
};

export type ForecastPoint = {
  dateISO: string;
  date: string;
  expected: number;
  conservative: number;
  confirmed: number;
  reserve: number;
  predictedSpend: number;
  confidenceBand: [number, number];
};

export type ForecastMarker = ForecastEvent & {
  dateLabel: string;
  balances: Record<ForecastScenario, number>;
};

export type SpendingModel = {
  predictedDailyAverage: number;
  weekdayAverages: Array<{ day: string; amount: number }>;
  trendPerMonth: number;
  residualStd: number;
  rSquared: number;
  observations: number;
};

export type SpendingGuidance = {
  targetDate: string;
  days: number;
  predictedDailyAverage: number;
  selectedDailyAverage: number;
  breakEvenDailyAverage: number;
  reserveDailyAverage: number;
  reductionForBreakEven: number;
  reductionForReserve: number;
  fixedPlanCanStayAboveZero: boolean;
};

export type ForecastResult = {
  points: ForecastPoint[];
  markers: ForecastMarker[];
  events: ForecastEvent[];
  model: SpendingModel;
  spendingGuidance: SpendingGuidance;
  horizonEnd: string;
  horizonLabel: string;
  currentBalance: number;
  reserve: number;
  safeToSpend: number;
  lowest: Record<ForecastScenario, { amount: number; date: string }>;
  forecastConfidence: number;
};

export type ForecastOptions = {
  horizon?: ForecastHorizon;
  includePredictedSpending?: boolean;
  includeCompanyExpenses?: boolean;
  includeReimbursements?: boolean;
  companyExpenses?: CompanyExpense[];
  dailySpendingAverage?: number;
  plannedExpenses?: PlannedExpense[];
};

const START_DATE = '2026-07-15';
const SMART_END_DATE = '2026-09-01';
const CURRENT_BALANCE = 3247.18;
const RESERVE = 500;
const SALARY = 3337.42;

export const defaultCompanyExpenses: CompanyExpense[] = [
  {
    id: 'neo-july',
    label: 'Neo travel expense',
    amount: 486.2,
    expenseDate: '2026-07-19',
    reimbursementDate: '2026-07-29',
    source: 'Neo'
  }
];

function utcDate(iso: string) {
  return new Date(`${iso}T00:00:00Z`);
}

function isoDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

function addDays(iso: string, days: number) {
  const date = utcDate(iso);
  date.setUTCDate(date.getUTCDate() + days);
  return isoDate(date);
}

function daysBetween(from: string, to: string) {
  return Math.round((utcDate(to).getTime() - utcDate(from).getTime()) / 86400000);
}

function formatDate(iso: string, withYear = false) {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    ...(withYear ? { year: 'numeric' } : {}),
    timeZone: 'UTC'
  }).format(utcDate(iso));
}

function formatLongDate(iso: string) {
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC'
  }).format(utcDate(iso));
}

function horizonEnd(horizon: ForecastHorizon, plannedExpenses: PlannedExpense[] = []) {
  if (horizon !== 'smart') return addDays(START_DATE, Number(horizon) - 1);
  let latest = SMART_END_DATE;
  for (const expense of plannedExpenses) {
    if (expense.status !== 'planned' && expense.status !== 'purchased') continue;
    const account = getPlanningAccount(expense.accountId);
    const cashDate = projectedCardPaymentDate(expense.purchaseDate, account);
    for (const candidate of [expense.purchaseDate, cashDate, expense.reimbursementDate].filter(Boolean) as string[]) {
      if (candidate > latest) latest = candidate;
    }
  }
  return latest;
}

function pseudoNoise(index: number) {
  const raw = Math.sin(index * 12.9898 + 4.1414) * 43758.5453;
  return (raw - Math.floor(raw)) - 0.5;
}

function featureVector(iso: string, origin: string) {
  const date = utcDate(iso);
  const weekday = date.getUTCDay();
  const day = date.getUTCDate();
  const trend = daysBetween(origin, iso) / 30;

  return [
    1,
    trend,
    weekday === 1 ? 1 : 0,
    weekday === 2 ? 1 : 0,
    weekday === 3 ? 1 : 0,
    weekday === 4 ? 1 : 0,
    weekday === 5 ? 1 : 0,
    weekday === 6 ? 1 : 0,
    day >= 27 ? 1 : 0
  ];
}

function solveLinearSystem(matrix: number[][], vector: number[]) {
  const n = vector.length;
  const augmented = matrix.map((row, i) => [...row, vector[i]]);

  for (let column = 0; column < n; column += 1) {
    let pivot = column;
    for (let row = column + 1; row < n; row += 1) {
      if (Math.abs(augmented[row][column]) > Math.abs(augmented[pivot][column])) pivot = row;
    }

    [augmented[column], augmented[pivot]] = [augmented[pivot], augmented[column]];
    const divisor = augmented[column][column] || 1e-9;
    for (let c = column; c <= n; c += 1) augmented[column][c] /= divisor;

    for (let row = 0; row < n; row += 1) {
      if (row === column) continue;
      const factor = augmented[row][column];
      for (let c = column; c <= n; c += 1) augmented[row][c] -= factor * augmented[column][c];
    }
  }

  return augmented.map((row) => row[n]);
}

function fitSpendingModel() {
  const historyStart = '2026-05-06';
  const observations = 70;
  const weekdayBase = [146, 108, 104, 116, 137, 184, 220];
  const rows: Array<{ date: string; amount: number; features: number[] }> = [];

  for (let index = 0; index < observations; index += 1) {
    const date = addDays(historyStart, index);
    const parsed = utcDate(date);
    const weekday = parsed.getUTCDay();
    const monthEnd = parsed.getUTCDate() >= 27 ? 17 : 0;
    const amount = Math.max(24, weekdayBase[weekday] + index * 0.13 + monthEnd + pseudoNoise(index) * 48);
    rows.push({ date, amount, features: featureVector(date, historyStart) });
  }

  const dimension = rows[0].features.length;
  const xtx = Array.from({ length: dimension }, () => Array(dimension).fill(0));
  const xty = Array(dimension).fill(0);

  for (const row of rows) {
    for (let i = 0; i < dimension; i += 1) {
      xty[i] += row.features[i] * row.amount;
      for (let j = 0; j < dimension; j += 1) xtx[i][j] += row.features[i] * row.features[j];
    }
  }

  for (let index = 0; index < dimension; index += 1) xtx[index][index] += 0.18;
  const coefficients = solveLinearSystem(xtx, xty);
  const predict = (iso: string) => featureVector(iso, historyStart).reduce((sum, value, i) => sum + value * coefficients[i], 0);
  const mean = rows.reduce((sum, row) => sum + row.amount, 0) / rows.length;
  const residuals = rows.map((row) => row.amount - predict(row.date));
  const residualSum = residuals.reduce((sum, value) => sum + value ** 2, 0);
  const totalSum = rows.reduce((sum, row) => sum + (row.amount - mean) ** 2, 0);
  const residualStd = Math.sqrt(residualSum / Math.max(1, rows.length - dimension));

  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const weekdayAverages = weekdays.map((day, weekday) => {
    const matching = rows.filter((row) => utcDate(row.date).getUTCDay() === weekday);
    return { day, amount: matching.reduce((sum, row) => sum + row.amount, 0) / matching.length };
  });

  return {
    predict: (iso: string) => Math.max(20, predict(iso)),
    summary: {
      predictedDailyAverage: weekdayAverages.reduce((sum, item) => sum + item.amount, 0) / 7,
      weekdayAverages,
      trendPerMonth: coefficients[1],
      residualStd,
      rSquared: Math.max(0, Math.min(1, 1 - residualSum / totalSum)),
      observations
    } satisfies SpendingModel
  };
}

const fittedModel = fitSpendingModel();

function recurringEvents(endDate: string): ForecastEvent[] {
  const events: ForecastEvent[] = [];

  for (let salaryDate = '2026-07-22'; salaryDate <= endDate; salaryDate = addDays(salaryDate, 14)) {
    events.push({
      id: `salary-${salaryDate}`,
      date: salaryDate,
      label: 'Salary',
      category: 'Income',
      amount: SALARY,
      confidence: 'confirmed',
      risk: 'protected',
      route: '/forecast/'
    });
  }

  const cursor = utcDate('2026-07-01');
  const end = utcDate(endDate);
  while (cursor <= end) {
    const year = cursor.getUTCFullYear();
    const month = cursor.getUTCMonth();
    const makeDate = (day: number) => isoDate(new Date(Date.UTC(year, month, day)));
    const addIfInRange = (event: ForecastEvent) => {
      if (event.date >= START_DATE && event.date <= endDate) events.push(event);
    };

    addIfInRange({
      id: `rent-${year}-${month + 1}`,
      date: makeDate(1),
      label: 'Rent',
      category: 'Housing',
      amount: -1487.5,
      confidence: 'confirmed',
      risk: 'severe',
      route: '/obligations/rent/'
    });
    addIfInRange({
      id: `parking-${year}-${month + 1}`,
      date: makeDate(1),
      label: 'Parking',
      category: 'Parking',
      amount: -250,
      confidence: 'confirmed',
      risk: 'material',
      route: '/obligations/'
    });
    addIfInRange({
      id: `amex-${year}-${month + 1}`,
      date: makeDate(18),
      label: month === 6 ? 'Amex statement' : 'Projected Amex statement',
      category: 'Card payment',
      amount: month === 6 ? -639.42 : -620,
      confidence: month === 6 ? 'confirmed' : 'expected',
      risk: 'material',
      route: '/plan/'
    });
    addIfInRange({
      id: `lendbuzz-${year}-${month + 1}`,
      date: makeDate(20),
      label: 'Lendbuzz auto loan',
      category: 'Secured loan',
      amount: -480.2,
      confidence: 'confirmed',
      risk: 'material',
      route: '/plan/'
    });
    addIfInRange({
      id: `spotify-${year}-${month + 1}`,
      date: makeDate(21),
      label: 'Spotify',
      category: 'Subscription',
      amount: -11.99,
      confidence: 'expected',
      risk: 'flexible'
    });
    addIfInRange({
      id: `chase-${year}-${month + 1}`,
      date: makeDate(24),
      label: month === 6 ? 'Chase card minimum' : 'Projected Chase payment',
      category: 'Card payment',
      amount: month === 6 ? -35 : -45,
      confidence: month === 6 ? 'confirmed' : 'expected',
      risk: 'cost',
      route: '/plan/'
    });
    addIfInRange({
      id: `insurance-${year}-${month + 1}`,
      date: makeDate(28),
      label: 'Auto insurance',
      category: 'Insurance',
      amount: -162.01,
      confidence: 'confirmed',
      risk: 'severe',
      route: '/forecast/'
    });

    cursor.setUTCMonth(cursor.getUTCMonth() + 1);
  }

  return events;
}

function companyExpenseEvents(expenses: CompanyExpense[], includeReimbursements: boolean): ForecastEvent[] {
  return expenses.flatMap((expense) => {
    const events: ForecastEvent[] = [
      {
        id: `${expense.id}-expense`,
        date: expense.expenseDate,
        label: expense.label,
        category: 'Company expense',
        amount: -Math.abs(expense.amount),
        confidence: 'confirmed',
        risk: 'flexible',
        companyExpenseId: expense.id
      }
    ];

    if (includeReimbursements) {
      events.push({
        id: `${expense.id}-reimbursement`,
        date: expense.reimbursementDate,
        label: `${expense.source} reimbursement`,
        category: 'Reimbursement',
        amount: Math.abs(expense.amount),
        confidence: 'expected',
        risk: 'protected',
        companyExpenseId: expense.id
      });
    }

    return events;
  });
}


function plannedExpenseEvents(expenses: PlannedExpense[]): ForecastEvent[] {
  return expenses
    .filter((expense) => expense.status === 'planned' || expense.status === 'purchased')
    .flatMap((expense) => {
      const account = getPlanningAccount(expense.accountId);
      const estimatedMaximum = Math.max(expense.amount, expense.maximumAmount ?? expense.amount);
      const risk = expenseRisk(expense.amount, expense.essential);
      const base = {
        plannedExpenseId: expense.id,
        confidence: 'expected' as const,
        risk,
        route: '/plan/',
        paymentMethod: `${account.institution} ${account.name}`
      };
      const events: ForecastEvent[] = [];

      if (account.type === 'credit' || account.type === 'charge') {
        events.push({
          ...base,
          id: `${expense.id}-purchase`,
          date: expense.purchaseDate,
          label: expense.name,
          category: 'Planned card purchase',
          amount: 0,
          displayAmount: -expense.amount,
          conservativeAmount: 0
        });
        events.push({
          ...base,
          id: `${expense.id}-payment`,
          date: projectedCardPaymentDate(expense.purchaseDate, account),
          label: `${expense.name} payment`,
          category: 'Planned card payment',
          amount: -expense.amount,
          displayAmount: -expense.amount,
          conservativeAmount: -estimatedMaximum
        });
      } else {
        events.push({
          ...base,
          id: `${expense.id}-purchase`,
          date: expense.purchaseDate,
          label: expense.name,
          category: 'Planned expense',
          amount: -expense.amount,
          displayAmount: -expense.amount,
          conservativeAmount: -estimatedMaximum
        });
      }

      if (expense.companyExpense && expense.reimbursementDate && (expense.reimbursementAmount ?? expense.amount) > 0) {
        events.push({
          ...base,
          id: `${expense.id}-reimbursement`,
          date: expense.reimbursementDate,
          label: `${expense.name} reimbursement`,
          category: 'Reimbursement',
          amount: expense.reimbursementAmount ?? expense.amount,
          displayAmount: expense.reimbursementAmount ?? expense.amount,
          conservativeAmount: 0,
          risk: 'protected'
        });
      }

      return events;
    });
}

function eventAmountForScenario(event: ForecastEvent, scenario: ForecastScenario) {
  if (scenario === 'conservative' && typeof event.conservativeAmount === 'number') return event.conservativeAmount;
  return event.amount;
}

function includedEvents(events: ForecastEvent[], scenario: ForecastScenario) {
  if (scenario === 'confirmed') return events.filter((event) => event.confidence === 'confirmed');
  return events;
}

function scenarioSpend(
  date: string,
  scenario: ForecastScenario,
  includePredictedSpending: boolean,
  dailySpendingAverage: number
) {
  if (!includePredictedSpending || scenario === 'confirmed') return 0;
  const modelAverage = Math.max(1, fittedModel.summary.predictedDailyAverage);
  const spendingScale = Math.max(0, dailySpendingAverage) / modelAverage;
  const expected = fittedModel.predict(date) * spendingScale;
  return scenario === 'conservative'
    ? expected * 1.22 + fittedModel.summary.residualStd * 0.12
    : expected;
}


function spendingLimitForFloor(events: ForecastEvent[], endDate: string, floor: number) {
  let fixedCash = CURRENT_BALANCE;
  let cumulativePredicted = 0;
  let multiplierLimit = Number.POSITIVE_INFINITY;
  let fixedPlanCanStayAboveFloor = true;
  const totalDays = daysBetween(START_DATE, endDate);

  for (let index = 0; index <= totalDays; index += 1) {
    const date = addDays(START_DATE, index);
    for (const event of events.filter((item) => item.date === date)) fixedCash += event.amount;
    cumulativePredicted += fittedModel.predict(date);

    if (fixedCash < floor) fixedPlanCanStayAboveFloor = false;
    if (cumulativePredicted > 0) {
      multiplierLimit = Math.min(multiplierLimit, (fixedCash - floor) / cumulativePredicted);
    }
  }

  const days = totalDays + 1;
  const baseDailyAverage = cumulativePredicted / days;
  const multiplier = Number.isFinite(multiplierLimit) ? Math.max(0, multiplierLimit) : 0;

  return {
    days,
    baseDailyAverage,
    dailyAverageLimit: Math.max(0, baseDailyAverage * multiplier),
    fixedPlanCanStayAboveFloor
  };
}

export function buildForecast(options: ForecastOptions = {}): ForecastResult {
  const horizon = options.horizon ?? 'smart';
  const plannedExpenses = options.plannedExpenses ?? [];
  const endDate = horizonEnd(horizon, plannedExpenses);
  const includePredictedSpending = options.includePredictedSpending ?? true;
  const includeCompanyExpenses = options.includeCompanyExpenses ?? true;
  const includeReimbursements = options.includeReimbursements ?? true;
  const expenses = options.companyExpenses ?? defaultCompanyExpenses;
  const dailySpendingAverage = Math.max(0, options.dailySpendingAverage ?? fittedModel.summary.predictedDailyAverage);

  const events = [
    ...recurringEvents(endDate),
    ...(includeCompanyExpenses ? companyExpenseEvents(expenses, includeReimbursements) : []),
    ...plannedExpenseEvents(plannedExpenses)
  ].sort((a, b) => a.date.localeCompare(b.date) || a.amount - b.amount);

  const balances: Record<ForecastScenario, number> = {
    expected: CURRENT_BALANCE,
    conservative: CURRENT_BALANCE,
    confirmed: CURRENT_BALANCE
  };
  const points: ForecastPoint[] = [];
  const pointBalances = new Map<string, Record<ForecastScenario, number>>();
  const totalDays = daysBetween(START_DATE, endDate);

  for (let index = 0; index <= totalDays; index += 1) {
    const date = addDays(START_DATE, index);
    const eventsToday = events.filter((event) => event.date === date);

    (Object.keys(balances) as ForecastScenario[]).forEach((scenario) => {
      balances[scenario] -= scenarioSpend(date, scenario, includePredictedSpending, dailySpendingAverage);
      for (const event of includedEvents(eventsToday, scenario)) balances[scenario] += eventAmountForScenario(event, scenario);
    });

    const uncertainty = fittedModel.summary.residualStd * Math.sqrt(index + 1) * 0.72;
    points.push({
      dateISO: date,
      date: formatDate(date),
      expected: Math.round(balances.expected * 100) / 100,
      conservative: Math.round(balances.conservative * 100) / 100,
      confirmed: Math.round(balances.confirmed * 100) / 100,
      reserve: RESERVE,
      predictedSpend: scenarioSpend(date, 'expected', includePredictedSpending, dailySpendingAverage),
      confidenceBand: [balances.expected - uncertainty, balances.expected + uncertainty]
    });
    pointBalances.set(date, { ...balances });
  }

  const markers = events.map((event) => ({
    ...event,
    dateLabel: formatDate(event.date),
    balances: pointBalances.get(event.date) ?? { ...balances }
  }));

  const lowest = (['expected', 'conservative', 'confirmed'] as ForecastScenario[]).reduce((result, scenario) => {
    const point = points.reduce((minimum, item) => item[scenario] < minimum[scenario] ? item : minimum, points[0]);
    result[scenario] = { amount: point[scenario], date: formatLongDate(point.dateISO) };
    return result;
  }, {} as Record<ForecastScenario, { amount: number; date: string }>);

  const expectedLowPoint = points.reduce((minimum, item) => item.expected < minimum.expected ? item : minimum, points[0]);
  const guidanceEvents = events.filter((event) => event.date <= expectedLowPoint.dateISO);
  const breakEvenLimit = spendingLimitForFloor(guidanceEvents, expectedLowPoint.dateISO, 0);
  const reserveLimit = spendingLimitForFloor(guidanceEvents, expectedLowPoint.dateISO, RESERVE);
  const predictedDailyAverage = breakEvenLimit.baseDailyAverage;
  const spendingGuidance: SpendingGuidance = {
    targetDate: formatLongDate(expectedLowPoint.dateISO),
    days: breakEvenLimit.days,
    predictedDailyAverage,
    selectedDailyAverage: dailySpendingAverage,
    breakEvenDailyAverage: breakEvenLimit.dailyAverageLimit,
    reserveDailyAverage: reserveLimit.dailyAverageLimit,
    reductionForBreakEven: Math.max(0, dailySpendingAverage - breakEvenLimit.dailyAverageLimit),
    reductionForReserve: Math.max(0, dailySpendingAverage - reserveLimit.dailyAverageLimit),
    fixedPlanCanStayAboveZero: breakEvenLimit.fixedPlanCanStayAboveFloor
  };

  const nextIncome = events.find((event) => event.amount > 0 && event.category === 'Income');
  const safeWindowEnd = nextIncome?.date ?? endDate;
  const beforeIncome = events.filter((event) => event.date >= START_DATE && event.date < safeWindowEnd);
  const requiredOutflows = beforeIncome.filter((event) => event.amount < 0).reduce((sum, event) => sum - event.amount, 0);
  const interimInflows = beforeIncome.filter((event) => event.amount > 0).reduce((sum, event) => sum + event.amount, 0);
  const spendingBeforeIncome = includePredictedSpending
    ? points.filter((point) => point.dateISO < safeWindowEnd).reduce((sum, point) => sum + point.predictedSpend, 0)
    : 0;
  const safeToSpend = Math.max(0, CURRENT_BALANCE + interimInflows - requiredOutflows - spendingBeforeIncome - RESERVE);

  const confirmedEventShare = events.length
    ? events.filter((event) => event.confidence === 'confirmed').length / events.length
    : 1;
  const forecastConfidence = Math.round(Math.min(96, 58 + fittedModel.summary.rSquared * 25 + confirmedEventShare * 14));

  return {
    points,
    markers,
    events,
    model: fittedModel.summary,
    spendingGuidance,
    horizonEnd: endDate,
    horizonLabel: horizon === 'smart'
      ? `Through ${formatLongDate(endDate)} · obligations, card cycles, and planned decisions`
      : `${horizon} days · through ${formatLongDate(endDate)}`,
    currentBalance: CURRENT_BALANCE,
    reserve: RESERVE,
    safeToSpend,
    lowest,
    forecastConfidence
  };
}

export const defaultForecast = buildForecast();
