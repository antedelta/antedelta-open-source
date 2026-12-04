'use client';

import { useMemo } from 'react';
import { Area, AreaChart, CartesianGrid, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Check, Database, RotateCcw, ShieldCheck, Sparkles, TrendingUp } from 'lucide-react';
import { AppShell, useBalancePrivacy } from '@/components/AppShell';
import { usePlanningModel } from '@/components/ModelContext';
import { PageHeader, StatusChip } from '@/components/ui';
import { currency } from '@/data/mock';
import { buildForecast } from '@/lib/forecast';

const accuracyData = [
  { day: 'Jul 8', predicted: 3610, actual: 3548 },
  { day: 'Jul 9', predicted: 3430, actual: 3398 },
  { day: 'Jul 10', predicted: 3285, actual: 3310 },
  { day: 'Jul 11', predicted: 6460, actual: 6512 },
  { day: 'Jul 12', predicted: 6250, actual: 6146 },
  { day: 'Jul 13', predicted: 6010, actual: 5938 },
  { day: 'Jul 14', predicted: 5740, actual: 5684 }
];

function ModelContent() {
  const { hidden } = useBalancePrivacy();
  const { dailySpendingAverage, plannedExpenses, resetDemoModel } = usePlanningModel();
  const forecast = useMemo(() => buildForecast({ dailySpendingAverage, plannedExpenses }), [dailySpendingAverage, plannedExpenses]);
  const confirmedEvents = forecast.events.filter((event) => event.confidence === 'confirmed').length;
  const expectedEvents = forecast.events.filter((event) => event.confidence === 'expected').length;

  return (
      <div className="page-stack model-page">
        <PageHeader title="Forecast model" description="Inspect the equations, variables, evidence, and uncertainty behind the projected cash path.">
          <button type="button" className="button button-secondary" onClick={resetDemoModel}><RotateCcw size={16} /> Reset demo model</button>
        </PageHeader>

        <section className="card model-equation-card">
          <div><span className="eyebrow">Core state equation</span><h2>Cash balance evolves one day at a time</h2><p>Known events and modeled behavior are applied to the previous day’s projected balance.</p></div>
          <div className="model-equation" aria-label="Balance at time t equals balance at time t minus one plus known inflows minus known outflows minus predicted spending">
            <span>B<sub>t</sub></span><i>=</i><span>B<sub>t−1</sub></span><i>+</i><span>I<sub>t</sub></span><i>−</i><span>O<sub>t</sub></span><i>−</i><span>Ŝ<sub>t</sub></span>
          </div>
          <div className="model-variable-key"><span><b>B</b> Checking balance</span><span><b>I</b> Known inflows</span><span><b>O</b> Obligations and planned cash events</span><span><b>Ŝ</b> Predicted everyday spending</span></div>
        </section>

        <section className="model-summary-grid">
          <div className="card model-confidence-summary"><span className="eyebrow">Current confidence</span><strong>{forecast.forecastConfidence}%</strong><div className="confidence-meter"><span style={{ width: `${forecast.forecastConfidence}%` }} /></div><p>Confidence combines account freshness, confirmed-event share, and spending-model fit.</p></div>
          <div className="card model-input-summary"><Database size={20} /><span><strong>{forecast.events.length}</strong><small>future events</small></span><span><strong>{confirmedEvents}</strong><small>confirmed</small></span><span><strong>{expectedEvents}</strong><small>expected</small></span><span><strong>{plannedExpenses.length}</strong><small>planned decisions</small></span></div>
          <div className="card model-error-summary"><TrendingUp size={20} /><span className="eyebrow">Typical daily error</span><strong>±{currency(forecast.model.residualStd, 'USD', hidden)}</strong><p>Based on {forecast.model.observations} fictional daily observations.</p></div>
        </section>

        <section className="model-detail-grid">
          <div className="card weekday-model-card"><div className="card-heading-row"><div><span className="eyebrow">Spending regression</span><h2>Learned weekday pattern</h2><p>The selected average scales this shape without flattening the daily pattern.</p></div><StatusChip risk="flexible" label={`R² ${forecast.model.rSquared.toFixed(2)}`} /></div><div className="model-factor-list">{forecast.model.weekdayAverages.map((item) => <div key={item.day}><span>{item.day}</span><div><i style={{ width: `${Math.min(100, item.amount / Math.max(...forecast.model.weekdayAverages.map((day) => day.amount)) * 100)}%` }} /></div><strong>{currency(item.amount, 'USD', hidden)}</strong></div>)}</div><div className="model-selected-spend"><span>Selected model pace</span><strong>{currency(dailySpendingAverage, 'USD', hidden)} / day</strong></div></div>

          <div className="card accuracy-chart-card"><div className="card-heading-row"><div><span className="eyebrow">Backtest</span><h2>Predicted versus actual cash</h2><p>A future production version will calculate this from real historical snapshots.</p></div><StatusChip risk="protected" label="Prototype sample" small /></div><div className="accuracy-chart-wrap"><ResponsiveContainer width="100%" height={270}><AreaChart data={accuracyData} margin={{ top: 10, right: 16, left: 2, bottom: 4 }} accessibilityLayer={false} tabIndex={-1}><defs><linearGradient id="accuracyGradient" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#2F62E8" stopOpacity={0.16} /><stop offset="100%" stopColor="#2F62E8" stopOpacity={0.01} /></linearGradient></defs><CartesianGrid vertical={false} stroke="#EEEAE4" /><XAxis dataKey="day" axisLine={false} tickLine={false} tickMargin={8} /><YAxis axisLine={false} tickLine={false} width={54} tickFormatter={(value) => `$${Math.round(Number(value) / 1000)}k`} /><Tooltip formatter={(value) => currency(Number(value), 'USD', hidden)} /><Area type="monotone" dataKey="predicted" stroke="#2F62E8" fill="url(#accuracyGradient)" strokeWidth={2.4} /><Line type="monotone" dataKey="actual" stroke="#1F9D68" strokeWidth={2.2} dot={false} /></AreaChart></ResponsiveContainer></div><div className="chart-key"><span><i className="key-predicted" /> Predicted</span><span><i className="key-actual" /> Actual</span></div></div>
        </section>

        <section className="card confidence-explanation-card"><div className="card-heading-row"><div><span className="eyebrow">Why confidence is not certainty</span><h2>Transparent evidence hierarchy</h2></div><ShieldCheck size={20} className="brand-icon" /></div><div className="confidence-evidence-grid"><div><Check size={16} /><span><strong>Confirmed</strong><small>Bank-reported balances, known salary, contractual obligations</small></span></div><div><Sparkles size={16} /><span><strong>Expected</strong><small>Reimbursements, recurring charges, planned expenses</small></span></div><div><TrendingUp size={16} /><span><strong>Predicted</strong><small>Everyday spending and uncertainty range</small></span></div></div></section>
      </div>
  );
}

export default function ModelPage() {
  return <AppShell><ModelContent /></AppShell>;
}
