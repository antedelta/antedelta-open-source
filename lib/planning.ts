import { accounts, type RiskLevel } from '@/data/mock';

export type PlannedExpenseStatus = 'draft' | 'planned' | 'purchased' | 'matched' | 'cancelled';

export type PlannedExpense = {
  id: string;
  name: string;
  amount: number;
  maximumAmount?: number;
  purchaseDate: string;
  accountId: string;
  category: string;
  currency: 'USD' | 'EUR';
  flexibleDate: boolean;
  essential: boolean;
  companyExpense: boolean;
  reimbursementAmount?: number;
  reimbursementDate?: string;
  status: PlannedExpenseStatus;
  notes?: string;
};

export type PlanningAccount = {
  id: string;
  institution: string;
  name: string;
  mask: string;
  type: 'checking' | 'savings' | 'credit' | 'charge';
  currency: 'USD' | 'EUR';
  creditLimit?: number;
  statementCloseDay?: number;
  dueDay?: number;
  paymentAccountId?: string;
};

export const planningAccounts: PlanningAccount[] = accounts
  .filter((account) => ['Checking', 'Savings', 'Credit card', 'Charge card'].includes(account.type))
  .map((account) => {
    if (account.id === 'amex-gold') {
      return {
        id: account.id,
        institution: account.institution,
        name: account.name,
        mask: account.mask,
        type: 'charge' as const,
        currency: account.currency as 'USD' | 'EUR',
        statementCloseDay: 14,
        dueDay: 8,
        paymentAccountId: 'chase-checking'
      };
    }

    if (account.id === 'chase-credit') {
      return {
        id: account.id,
        institution: account.institution,
        name: account.name,
        mask: account.mask,
        type: 'credit' as const,
        currency: account.currency as 'USD' | 'EUR',
        creditLimit: 3500,
        statementCloseDay: 27,
        dueDay: 24,
        paymentAccountId: 'chase-checking'
      };
    }

    return {
      id: account.id,
      institution: account.institution,
      name: account.name,
      mask: account.mask,
      type: account.type === 'Savings' ? 'savings' as const : 'checking' as const,
      currency: account.currency as 'USD' | 'EUR'
    };
  });

export const defaultPlannedExpenses: PlannedExpense[] = [
  {
    id: 'demo-furniture',
    name: 'Furniture purchase',
    amount: 850,
    maximumAmount: 1000,
    purchaseDate: '2026-08-10',
    accountId: 'amex-gold',
    category: 'Home',
    currency: 'USD',
    flexibleDate: true,
    essential: false,
    companyExpense: false,
    status: 'planned',
    notes: 'Fictional planned expense included to demonstrate the planning model.'
  }
];

function utcDate(iso: string) {
  return new Date(`${iso}T00:00:00Z`);
}

function isoDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

function daysInMonth(year: number, month: number) {
  return new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
}

function dateWithDay(year: number, month: number, day: number) {
  return isoDate(new Date(Date.UTC(year, month, Math.min(day, daysInMonth(year, month)))));
}

export function getPlanningAccount(accountId: string) {
  return planningAccounts.find((account) => account.id === accountId) ?? planningAccounts[0];
}

export function projectedCardPaymentDate(purchaseDate: string, account: PlanningAccount) {
  if (account.type !== 'credit' && account.type !== 'charge') return purchaseDate;
  const purchase = utcDate(purchaseDate);
  const closeDay = account.statementCloseDay ?? 25;
  const dueDay = account.dueDay ?? 20;
  const purchaseDay = purchase.getUTCDate();
  const statementMonthOffset = purchaseDay <= closeDay ? 0 : 1;
  const statementMonth = purchase.getUTCMonth() + statementMonthOffset;
  const statementYear = purchase.getUTCFullYear() + Math.floor(statementMonth / 12);
  const normalizedStatementMonth = ((statementMonth % 12) + 12) % 12;
  const dueMonth = normalizedStatementMonth + 1;
  const dueYear = statementYear + Math.floor(dueMonth / 12);
  return dateWithDay(dueYear, dueMonth % 12, dueDay);
}

export function expenseRisk(amount: number, essential: boolean): RiskLevel {
  if (essential && amount >= 1000) return 'severe';
  if (amount >= 1500) return 'material';
  if (amount >= 500) return 'cost';
  return 'flexible';
}

export function accountLabel(accountId: string) {
  const account = getPlanningAccount(accountId);
  return `${account.institution} ${account.name} •••• ${account.mask}`;
}
