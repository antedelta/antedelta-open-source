'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { exchangeRates } from '@/data/mock';

type FxRateStatus = 'loading' | 'fresh' | 'cached' | 'fallback';

type StoredFxRate = {
  rate: number;
  rateDate: string;
  fetchedAt: string;
};

type FxRateState = StoredFxRate & {
  status: FxRateStatus;
  error?: string;
};

const CACHE_KEY = 'ante-delta:fx:eur-usd';
const ENDPOINT = 'https://api.frankfurter.dev/v2/rate/EUR/USD?providers=ECB';

const fallbackState: FxRateState = {
  rate: exchangeRates.EUR_USD,
  rateDate: '',
  fetchedAt: '',
  status: 'loading'
};

function readCachedRate(): StoredFxRate | null {
  try {
    const value = window.localStorage.getItem(CACHE_KEY);
    if (!value) return null;

    const parsed = JSON.parse(value) as Partial<StoredFxRate>;
    if (
      typeof parsed.rate !== 'number' ||
      !Number.isFinite(parsed.rate) ||
      parsed.rate <= 0 ||
      typeof parsed.rateDate !== 'string' ||
      typeof parsed.fetchedAt !== 'string'
    ) {
      return null;
    }

    return parsed as StoredFxRate;
  } catch {
    return null;
  }
}

function writeCachedRate(value: StoredFxRate) {
  try {
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(value));
  } catch {
    // The rate still works for this session when storage is unavailable.
  }
}

export function useEurUsdRate() {
  const [state, setState] = useState<FxRateState>(fallbackState);
  const controllerRef = useRef<AbortController | null>(null);

  const refresh = useCallback(async () => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;

    setState((current) => ({ ...current, status: current.rateDate ? current.status : 'loading', error: undefined }));

    try {
      const response = await fetch(ENDPOINT, {
        cache: 'no-store',
        headers: { Accept: 'application/json' },
        signal: controller.signal
      });

      if (!response.ok) {
        throw new Error(`FX service returned ${response.status}`);
      }

      const data = await response.json() as {
        rate?: number;
        date?: string;
      };

      if (typeof data.rate !== 'number' || !Number.isFinite(data.rate) || data.rate <= 0 || !data.date) {
        throw new Error('FX service returned an invalid rate');
      }

      const next: StoredFxRate = {
        rate: data.rate,
        rateDate: data.date,
        fetchedAt: new Date().toISOString()
      };

      writeCachedRate(next);
      setState({ ...next, status: 'fresh' });
    } catch (error) {
      if (controller.signal.aborted) return;

      const cached = readCachedRate();
      if (cached) {
        setState({
          ...cached,
          status: 'cached',
          error: error instanceof Error ? error.message : 'Unable to refresh rate'
        });
        return;
      }

      setState({
        rate: exchangeRates.EUR_USD,
        rateDate: '',
        fetchedAt: '',
        status: 'fallback',
        error: error instanceof Error ? error.message : 'Unable to refresh rate'
      });
    }
  }, []);

  useEffect(() => {
    const cached = readCachedRate();
    if (cached) {
      setState({ ...cached, status: 'cached' });
    }

    void refresh();
    return () => controllerRef.current?.abort();
  }, [refresh]);

  return {
    ...state,
    refresh,
    isRefreshing: state.status === 'loading'
  };
}
