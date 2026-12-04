'use client';

import { AppShell } from '@/components/AppShell';
import { PageHeader, StatusChip } from '@/components/ui';
import { usePlanningModel } from '@/components/ModelContext';
import { currency } from '@/data/mock';

function SettingsContent() {
  const { dailySpendingAverage, setDailySpendingAverage } = usePlanningModel();
  return <div className="page-stack settings-v1-page"><PageHeader title="Settings" description="Workspace, forecasting, currency, and display preferences." />
    <section className="settings-grid">
      <div className="card settings-section"><span className="eyebrow">Financial model</span><h2>Core preferences</h2><label className="settings-row"><span><strong>Base currency</strong><small>All consolidated values</small></span><StatusChip risk="flexible" label="USD" /></label><label className="settings-row"><span><strong>Protected checking reserve</strong><small>Used by the forecast and Planner</small></span><strong>{currency(500)}</strong></label><label className="settings-row"><span><strong>Everyday spending pace</strong><small>Current selected model input</small></span><input type="number" min="0" value={dailySpendingAverage} onChange={(event)=>setDailySpendingAverage(Number(event.target.value))}/></label></div>
      <div className="card settings-section"><span className="eyebrow">Display</span><h2>Interface</h2><label className="settings-row"><span><strong>Appearance</strong><small>Version 1.0 launches in light mode</small></span><StatusChip risk="protected" label="Light" /></label><label className="settings-row"><span><strong>Number format</strong><small>U.S. currency and dates</small></span><strong>$1,234.56</strong></label><label className="settings-row"><span><strong>Time zone</strong><small>Notification and deadline calculations</small></span><strong>America/Chicago</strong></label></div>
    </section>
  </div>;
}

export default function SettingsPage() {
  return <AppShell><SettingsContent /></AppShell>;
}
