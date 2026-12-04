'use client';

import { useMemo } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { currency } from '@/data/mock';
import type { ForecastResult } from '@/lib/forecast';

function weekLabel(iso: string) {
  const date = new Date(`${iso}T00:00:00Z`);
  const start = new Date(date);
  start.setUTCDate(date.getUTCDate() - date.getUTCDay());
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(start);
}

function compactMoney(value: number) {
  const sign = value < 0 ? '−' : '';
  const absolute = Math.abs(value);
  if (absolute >= 1000) return `${sign}$${(absolute / 1000).toFixed(absolute >= 10000 ? 0 : 1)}k`;
  return `${sign}$${Math.round(absolute)}`;
}

export function ForecastDecompositionChart({ forecast }: { forecast: ForecastResult }) {
  const data = useMemo(() => {
    const weeks = new Map<string, { week: string; income: number; obligations: number; spending: number; planned: number; reimbursements: number }>();
    const ensure = (iso: string) => {
      const key = weekLabel(iso);
      if (!weeks.has(key)) weeks.set(key, { week: key, income: 0, obligations: 0, spending: 0, planned: 0, reimbursements: 0 });
      return weeks.get(key)!;
    };

    for (const point of forecast.points) ensure(point.dateISO).spending -= point.predictedSpend;
    for (const event of forecast.events) {
      const row = ensure(event.date);
      const amount = event.amount;
      if (event.category === 'Income') row.income += amount;
      else if (event.category === 'Reimbursement') row.reimbursements += amount;
      else if (event.plannedExpenseId) row.planned += amount;
      else row.obligations += amount;
    }
    return Array.from(weeks.values());
  }, [forecast]);

  return (
    <div className="decomposition-chart" aria-label="Weekly forecast decomposition">
      <ResponsiveContainer width="100%" height={270}>
        <BarChart data={data} margin={{ top: 10, right: 14, bottom: 6, left: 4 }} stackOffset="sign" accessibilityLayer={false} tabIndex={-1}>
          <CartesianGrid vertical={false} stroke="#EEEAE4" />
          <XAxis dataKey="week" axisLine={false} tickLine={false} tickMargin={10} tick={{ fontSize: 11, fill: '#77736D' }} />
          <YAxis axisLine={false} tickLine={false} tickMargin={8} tickFormatter={compactMoney} width={62} tick={{ fontSize: 11, fill: '#77736D' }} />
          <ReferenceLine y={0} stroke="#CFC9C0" />
          <Tooltip
            cursor={{ fill: 'rgba(47,98,232,0.035)' }}
            formatter={(value, name) => [currency(Number(value), 'USD'), String(name).replace(/^./, (char) => char.toUpperCase())]}
            contentStyle={{ border: '1px solid #E5E0D8', borderRadius: 14, boxShadow: '0 12px 32px rgba(34,31,27,.09)' }}
          />
          <Bar dataKey="income" stackId="cash" fill="#1F9D68" radius={[4, 4, 0, 0]} />
          <Bar dataKey="reimbursements" stackId="cash" fill="#73C79F" />
          <Bar dataKey="obligations" stackId="cash" fill="#D07532" />
          <Bar dataKey="planned" stackId="cash" fill="#7B52D9" />
          <Bar dataKey="spending" stackId="cash" fill="#9CB5F8">
            {data.map((entry) => <Cell key={entry.week} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <div className="chart-key decomposition-key">
        <span><i className="key-income" /> Income</span>
        <span><i className="key-reimbursement" /> Reimbursements</span>
        <span><i className="key-obligations" /> Obligations</span>
        <span><i className="key-planned" /> Planned expenses</span>
        <span><i className="key-spending" /> Everyday spending</span>
      </div>
    </div>
  );
}
