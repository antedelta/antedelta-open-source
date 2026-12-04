'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { defaultForecast } from '@/lib/forecast';
import { defaultPlannedExpenses, type PlannedExpense } from '@/lib/planning';

const DAILY_SPENDING_KEY = 'ante-delta-daily-spending';
const PLANNED_EXPENSES_KEY = 'ante-delta-planned-expenses-v1';

export type ModelContextValue = {
  dailySpendingAverage: number;
  setDailySpendingAverage: (value: number) => void;
  plannedExpenses: PlannedExpense[];
  addPlannedExpense: (expense: PlannedExpense) => void;
  updatePlannedExpense: (id: string, updates: Partial<PlannedExpense>) => void;
  removePlannedExpense: (id: string) => void;
  resetDemoModel: () => void;
  hydrated: boolean;
};

const defaultDailySpending = Math.round(defaultForecast.model.predictedDailyAverage);

const ModelContext = createContext<ModelContextValue | null>(null);

function isStoredExpense(item: unknown): item is PlannedExpense {
  if (!item || typeof item !== 'object') return false;
  const expense = item as Partial<PlannedExpense>;
  return typeof expense.id === 'string'
    && typeof expense.name === 'string'
    && Number.isFinite(expense.amount)
    && typeof expense.purchaseDate === 'string'
    && typeof expense.accountId === 'string'
    && (expense.currency === 'USD' || expense.currency === 'EUR')
    && typeof expense.status === 'string';
}

function safeParseExpenses(value: string | null) {
  if (!value) return null;
  try {
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) return null;
    return parsed.filter(isStoredExpense);
  } catch {
    return null;
  }
}

export function ModelProvider({ children }: { children: React.ReactNode }) {
  const [dailySpendingAverage, setDailySpendingState] = useState(defaultDailySpending);
  const [plannedExpenses, setPlannedExpenses] = useState<PlannedExpense[]>(defaultPlannedExpenses);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const storedSpending = Number(window.localStorage.getItem(DAILY_SPENDING_KEY));
      if (Number.isFinite(storedSpending) && storedSpending >= 0) setDailySpendingState(Math.round(storedSpending));
      const storedExpenses = safeParseExpenses(window.localStorage.getItem(PLANNED_EXPENSES_KEY));
      if (storedExpenses) setPlannedExpenses(storedExpenses);
    } catch {
      // The prototype remains usable when local storage is blocked.
    } finally {
      setHydrated(true);
    }
  }, []);

  const writeExpenses = (next: PlannedExpense[]) => {
    try {
      window.localStorage.setItem(PLANNED_EXPENSES_KEY, JSON.stringify(next));
    } catch {
      // Keep in-memory state when storage is unavailable.
    }
    return next;
  };

  const setDailySpendingAverage = (value: number) => {
    const normalized = Math.max(0, Math.round(value));
    setDailySpendingState(normalized);
    try {
      window.localStorage.setItem(DAILY_SPENDING_KEY, String(normalized));
    } catch {
      // Keep in-memory state when storage is unavailable.
    }
  };

  const value = useMemo<ModelContextValue>(() => ({
    dailySpendingAverage,
    setDailySpendingAverage,
    plannedExpenses,
    addPlannedExpense: (expense) => setPlannedExpenses((current) => writeExpenses([...current, expense])),
    updatePlannedExpense: (id, updates) => setPlannedExpenses((current) => writeExpenses(current.map((item) => item.id === id ? { ...item, ...updates } : item))),
    removePlannedExpense: (id) => setPlannedExpenses((current) => writeExpenses(current.filter((item) => item.id !== id))),
    resetDemoModel: () => {
      setDailySpendingAverage(defaultDailySpending);
      setPlannedExpenses(writeExpenses(defaultPlannedExpenses));
    },
    hydrated
  }), [dailySpendingAverage, hydrated, plannedExpenses]);

  return <ModelContext.Provider value={value}>{children}</ModelContext.Provider>;
}

export function usePlanningModel() {
  const context = useContext(ModelContext);
  if (!context) throw new Error('usePlanningModel must be used inside ModelProvider');
  return context;
}
