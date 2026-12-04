'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Keeps a range control responsive while deferring expensive downstream work.
 * The thumb and value label update immediately, while onCommit runs after the
 * user pauses or explicitly finishes an interaction.
 */
export function useStableRange(
  committedValue: number,
  onCommit: (value: number) => void,
  delay = 140
) {
  const [draftValue, setDraftValue] = useState(committedValue);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latestRef = useRef(committedValue);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    latestRef.current = committedValue;
    setDraftValue(committedValue);
  }, [committedValue]);

  useEffect(() => clearTimer, [clearTimer]);

  const updateDraft = useCallback((nextValue: number) => {
    if (!Number.isFinite(nextValue)) return;

    latestRef.current = nextValue;
    setDraftValue(nextValue);
    clearTimer();
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      onCommit(latestRef.current);
    }, delay);
  }, [clearTimer, delay, onCommit]);

  const commitNow = useCallback(() => {
    clearTimer();
    onCommit(latestRef.current);
  }, [clearTimer, onCommit]);

  const reset = useCallback((nextValue: number) => {
    clearTimer();
    latestRef.current = nextValue;
    setDraftValue(nextValue);
    onCommit(nextValue);
  }, [clearTimer, onCommit]);

  return {
    draftValue,
    updateDraft,
    commitNow,
    reset,
    isPending: draftValue !== committedValue
  };
}
