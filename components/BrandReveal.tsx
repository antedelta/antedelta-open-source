'use client';

import { useEffect, useState } from 'react';
import { BrandLockup } from '@/components/BrandLogo';

const REVEAL_KEY = 'ante-delta-brand-reveal-v2';

export function BrandReveal() {
  const [visible, setVisible] = useState(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(REVEAL_KEY)) return;
      window.sessionStorage.setItem(REVEAL_KEY, 'seen');
    } catch {
      // The reveal is decorative. Continue even when storage is unavailable.
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setVisible(true);

    const holdTimer = window.setTimeout(() => setLeaving(true), reducedMotion ? 250 : 1050);
    const removeTimer = window.setTimeout(() => setVisible(false), reducedMotion ? 450 : 1500);

    return () => {
      window.clearTimeout(holdTimer);
      window.clearTimeout(removeTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div className={`brand-reveal ${leaving ? 'is-leaving' : ''}`} aria-hidden="true">
      <BrandLockup markSize={150} orientation="vertical" className="brand-reveal-lockup" />
      <span>See what follows.</span>
    </div>
  );
}
