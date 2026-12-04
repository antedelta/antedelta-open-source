export type RiskLevel = 'protected' | 'flexible' | 'cost' | 'material' | 'severe' | 'underway';


export type ForecastMarker = {
  id: string;
  date: string;
  label: string;
  category: string;
  amount: number;
  balance: number;
  risk: RiskLevel;
  route: string;
};

export type Obligation = {
  id: string;
  name: string;
  institution?: string;
  amount: number;
  date: string;
  dateLabel: string;
  account: string;
  type: 'rent' | 'parking' | 'loan' | 'card' | 'subscription' | 'insurance';
  risk: RiskLevel;
  status: string;
  consequence: string;
};

export const currentDate = 'July 15, 2026';

export const exchangeRates = {
  EUR_USD: 1.09
};

export const cashPosition = {
  checking: 3247.18,
  savings: 8500,
  upcoming: 2857.12,
  reserve: 500,
  safeToSpend: 1097.18,
  lowestProjected: 310.06,
  lowestDate: 'August 1'
};

export const accounts = [
  {
    id: 'chase-checking',
    institution: 'Chase',
    name: 'Total Checking',
    mask: '3421',
    type: 'Checking',
    balance: 3247.18,
    currency: 'USD',
    status: 'Connected',
    freshness: 'Updated 2h ago',
    tone: 'blue'
  },
  {
    id: 'chase-savings',
    institution: 'Chase',
    name: 'Savings',
    mask: '1187',
    type: 'Savings',
    balance: 8500,
    currency: 'USD',
    status: 'Connected',
    freshness: 'Updated 2h ago',
    tone: 'blue'
  },
  {
    id: 'amex-gold',
    institution: 'Amex',
    name: 'Gold Card',
    mask: '1009',
    type: 'Charge card',
    balance: -639.42,
    currency: 'USD',
    status: 'Connected',
    freshness: 'Updated 3h ago',
    tone: 'slate'
  },
  {
    id: 'chase-credit',
    institution: 'Chase',
    name: 'Freedom Unlimited',
    mask: '7788',
    type: 'Credit card',
    balance: -371,
    currency: 'USD',
    status: 'Connected',
    freshness: 'Updated 2h ago',
    tone: 'blue'
  },
  {
    id: 'revolut-usd',
    institution: 'Revolut',
    name: 'USD Pocket',
    mask: 'USD',
    type: 'Checking',
    balance: 1280,
    currency: 'USD',
    status: 'Connected',
    freshness: 'Updated yesterday',
    tone: 'black'
  },
  {
    id: 'revolut-eur',
    institution: 'Revolut',
    name: 'EUR Pocket',
    mask: 'EUR',
    type: 'Checking',
    balance: 840,
    currency: 'EUR',
    status: 'Connected',
    freshness: 'Updated yesterday',
    tone: 'black'
  },
  {
    id: 'sg-checking',
    institution: 'SG',
    name: 'Compte courant',
    mask: '9240',
    type: 'Checking',
    balance: 1460.34,
    currency: 'EUR',
    status: 'Needs review',
    freshness: 'Updated 3 days ago',
    tone: 'red'
  },
  {
    id: 'lendbuzz',
    institution: 'Lendbuzz',
    name: 'Auto Loan',
    mask: '8842',
    type: 'Loan',
    balance: -23364.19,
    currency: 'USD',
    status: 'Manual',
    freshness: 'Confirmed Jul 2',
    tone: 'green'
  }
];

export const obligations: Obligation[] = [
  {
    id: 'amex-july',
    name: 'Amex payment',
    institution: 'Amex',
    amount: 639.42,
    date: '2026-07-18',
    dateLabel: 'Due in 3 days',
    account: 'Chase Checking •••• 3421',
    type: 'card',
    risk: 'material',
    status: 'Not scheduled',
    consequence: 'A late fee may apply. Continued nonpayment can lead to account restrictions and credit reporting.'
  },
  {
    id: 'lendbuzz-july',
    name: 'Lendbuzz auto loan',
    institution: 'Lendbuzz',
    amount: 480.2,
    date: '2026-07-20',
    dateLabel: 'Due in 5 days',
    account: 'Chase Checking •••• 3421',
    type: 'loan',
    risk: 'material',
    status: 'Autopay unconfirmed',
    consequence: 'Missing a secured auto-loan payment may lead to fees, default, credit damage, or repossession risk.'
  },
  {
    id: 'spotify-july',
    name: 'Spotify',
    institution: 'Spotify',
    amount: 11.99,
    date: '2026-07-21',
    dateLabel: 'Due in 6 days',
    account: 'Amex Gold •••• 1009',
    type: 'subscription',
    risk: 'flexible',
    status: 'Likely renewal',
    consequence: 'The service may renew. Canceling before renewal avoids the charge.'
  },
  {
    id: 'chase-card-july',
    name: 'Chase card minimum',
    institution: 'Chase',
    amount: 35,
    date: '2026-07-24',
    dateLabel: 'Due in 9 days',
    account: 'Chase Checking •••• 3421',
    type: 'card',
    risk: 'cost',
    status: 'Minimum due',
    consequence: 'Paying the minimum keeps the account current, but interest and elevated utilization may continue.'
  },
  {
    id: 'insurance-july',
    name: 'Auto insurance',
    institution: 'Insurance',
    amount: 162.01,
    date: '2026-07-28',
    dateLabel: 'Due in 13 days',
    account: 'Chase Checking •••• 3421',
    type: 'insurance',
    risk: 'severe',
    status: 'Autopay scheduled',
    consequence: 'A lapse could leave the vehicle uninsured and create legal and financial exposure.'
  },
  {
    id: 'rent-august',
    name: 'Rent',
    institution: 'Building management',
    amount: 1487.5,
    date: '2026-08-01',
    dateLabel: 'Due in 17 days',
    account: 'Chase Checking •••• 3421',
    type: 'rent',
    risk: 'severe',
    status: 'Not scheduled',
    consequence: 'Late payment can create fees and, if unresolved, may begin the landlord’s nonpayment process.'
  },
  {
    id: 'parking-august',
    name: 'Parking',
    institution: 'Building management',
    amount: 250,
    date: '2026-08-01',
    dateLabel: 'Due in 17 days',
    account: 'Chase Checking •••• 3421',
    type: 'parking',
    risk: 'material',
    status: 'Not scheduled',
    consequence: 'Late payment may create a fee or access issue, but it does not carry the same housing consequence as unpaid rent.'
  }
];

export const alerts = [
  {
    id: 'cash-shortage',
    title: 'Cash reserve at risk before rent',
    summary: 'Your projected Chase balance falls to $310 on August 1, below your $500 reserve.',
    dateLabel: 'In 17 days',
    amount: 189.94,
    risk: 'material' as RiskLevel,
    route: '/forecast/'
  },
  {
    id: 'amex-due',
    title: 'Amex payment due in 3 days',
    summary: 'The $639.42 statement is not scheduled. Review payment options before the due date.',
    dateLabel: 'July 18',
    amount: 639.42,
    risk: 'material' as RiskLevel,
    route: '/plan/'
  },
  {
    id: 'utilization',
    title: 'Chase utilization is above target',
    summary: 'Current revolving utilization is 10.6%. Pay $56 to return to the 9% target.',
    dateLabel: 'Statement closes Jul 28',
    amount: 56,
    risk: 'cost' as RiskLevel,
    route: '/plan/'
  },
  {
    id: 'sg-stale',
    title: 'SG information may be stale',
    summary: 'The account last refreshed three days ago, so the EUR forecast may omit recent activity.',
    dateLabel: 'Review connection',
    amount: 0,
    risk: 'flexible' as RiskLevel,
    route: '/accounts/'
  }
];

export const forecastData = [
  { date: 'Jul 15', expected: 3247, conservative: 3247, reserve: 500 },
  { date: 'Jul 18', expected: 2608, conservative: 2520, reserve: 500 },
  { date: 'Jul 20', expected: 2128, conservative: 1990, reserve: 500 },
  { date: 'Jul 22', expected: 5465, conservative: 5220, reserve: 500 },
  { date: 'Jul 24', expected: 5380, conservative: 5100, reserve: 500 },
  { date: 'Jul 28', expected: 4780, conservative: 4320, reserve: 500 },
  { date: 'Aug 1', expected: 310, conservative: -120, reserve: 500 },
  { date: 'Aug 3', expected: 520, conservative: 110, reserve: 500 },
  { date: 'Aug 7', expected: 940, conservative: 560, reserve: 500 },
  { date: 'Aug 12', expected: 1280, conservative: 880, reserve: 500 },
  { date: 'Aug 14', expected: 1510, conservative: 1040, reserve: 500 }
];

export const monthly = {
  income: 6850,
  spending: 3214.45,
  reimbursements: 786.76,
  savings: 1422.31,
  savingsRate: 20.8,
  netWorth: 78642.19,
  netWorthChange: 2814.32
};

export const utilization = {
  overall: 10.6,
  target: 9,
  high: 30,
  cards: [
    { name: 'Chase Freedom', mask: '7788', utilization: 10.6, balance: 371, limit: 3500 },
    { name: 'Amex Gold', mask: '1009', utilization: null, balance: 639.42, limit: null }
  ]
};


export const forecastMarkers: ForecastMarker[] = [
  { id: 'amex', date: 'Jul 18', label: 'Amex statement', category: 'Card payment', amount: -639.42, balance: 2608, risk: 'material', route: '/plan/' },
  { id: 'lendbuzz', date: 'Jul 20', label: 'Lendbuzz auto loan', category: 'Secured loan', amount: -480.2, balance: 2128, risk: 'material', route: '/plan/' },
  { id: 'salary', date: 'Jul 22', label: 'Salary', category: 'Income', amount: 3337.42, balance: 5465, risk: 'protected', route: '/forecast/' },
  { id: 'chase-minimum', date: 'Jul 24', label: 'Chase card minimum', category: 'Card payment', amount: -35, balance: 5380, risk: 'cost', route: '/plan/' },
  { id: 'insurance', date: 'Jul 28', label: 'Auto insurance', category: 'Insurance', amount: -162.01, balance: 4780, risk: 'severe', route: '/forecast/' },
  { id: 'rent', date: 'Aug 1', label: 'Rent', category: 'Housing', amount: -1487.5, balance: 560, risk: 'severe', route: '/obligations/rent/' },
  { id: 'parking', date: 'Aug 1', label: 'Parking', category: 'Parking', amount: -250, balance: 310, risk: 'material', route: '/obligations/' }
];

export const timelineEvents = [
  { date: 'Jul 18', label: 'Amex statement', amount: -639.42, category: 'Payment' },
  { date: 'Jul 20', label: 'Lendbuzz', amount: -480.2, category: 'Loan' },
  { date: 'Jul 21', label: 'Spotify', amount: -11.99, category: 'Subscription' },
  { date: 'Jul 22', label: 'Salary', amount: 3337.42, category: 'Income' },
  { date: 'Jul 24', label: 'Chase minimum', amount: -35, category: 'Payment' },
  { date: 'Jul 28', label: 'Insurance', amount: -162.01, category: 'Insurance' },
  { date: 'Aug 1', label: 'Rent', amount: -1487.5, category: 'Housing' },
  { date: 'Aug 1', label: 'Parking', amount: -250, category: 'Parking' }
];

export function currency(value: number, code = 'USD', hide = false) {
  if (hide) return '•••••';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: code,
    maximumFractionDigits: 2
  }).format(value);
}
