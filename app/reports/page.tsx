'use client';

import { Area, AreaChart, Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { AppShell, useBalancePrivacy } from '@/components/AppShell';
import { PageHeader, StatusChip } from '@/components/ui';
import { currency } from '@/data/mock';

const cashBuffer = [
  { month: 'Feb', reserve: 1120, safe: 620 }, { month: 'Mar', reserve: 980, safe: 410 }, { month: 'Apr', reserve: 1410, safe: 820 },
  { month: 'May', reserve: 760, safe: 180 }, { month: 'Jun', reserve: 930, safe: 360 }, { month: 'Jul', reserve: 500, safe: 68 }
];
const utilization = [{ month: 'Feb', value: 18 }, { month: 'Mar', value: 14 }, { month: 'Apr', value: 8 }, { month: 'May', value: 12 }, { month: 'Jun', value: 9.4 }, { month: 'Jul', value: 10.6 }];
const debt = [{ month: 'Feb', loan: 25800, cards: 1840 }, { month: 'Mar', loan: 25320, cards: 1290 }, { month: 'Apr', loan: 24840, cards: 760 }, { month: 'May', loan: 24355, cards: 1410 }, { month: 'Jun', loan: 23870, cards: 1180 }, { month: 'Jul', loan: 23364, cards: 1010 }];

export default function ReportsPage() {
  const { hidden } = useBalancePrivacy();
  return <AppShell><div className="page-stack reports-page"><PageHeader title="Reports" description="Backward-looking evidence used to improve forward-looking decisions." />
    <section className="reports-grid">
      <div className="card report-card wide"><div className="card-heading-row"><div><span className="eyebrow">Liquidity resilience</span><h2>Cash buffer history</h2><p>Lowest monthly balance and safe-to-spend capacity.</p></div><StatusChip risk="cost" label="Tighter in July" /></div><div className="report-chart"><ResponsiveContainer width="100%" height={280}><AreaChart data={cashBuffer} accessibilityLayer={false} tabIndex={-1}><defs><linearGradient id="reserveHistory" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#2F62E8" stopOpacity={0.18}/><stop offset="100%" stopColor="#2F62E8" stopOpacity={0.01}/></linearGradient></defs><CartesianGrid vertical={false} stroke="#EEEAE4"/><XAxis dataKey="month" axisLine={false} tickLine={false}/><YAxis axisLine={false} tickLine={false} width={60} tickFormatter={(v)=>`$${v}`}/><Tooltip formatter={(v)=>currency(Number(v),'USD',hidden)}/><Area dataKey="reserve" type="monotone" stroke="#2F62E8" fill="url(#reserveHistory)" strokeWidth={2.4}/><Line dataKey="safe" type="monotone" stroke="#1F9D68" strokeWidth={2.1}/></AreaChart></ResponsiveContainer></div></div>
      <div className="card report-card"><div className="card-heading-row"><div><span className="eyebrow">Credit profile</span><h2>Utilization history</h2></div><StatusChip risk="cost" label="10.6% now" small /></div><div className="report-chart"><ResponsiveContainer width="100%" height={240}><LineChart data={utilization} accessibilityLayer={false} tabIndex={-1}><CartesianGrid vertical={false} stroke="#EEEAE4"/><XAxis dataKey="month" axisLine={false} tickLine={false}/><YAxis axisLine={false} tickLine={false} domain={[0,30]} width={40} tickFormatter={(v)=>`${v}%`}/><Tooltip formatter={(v)=>`${Number(v).toFixed(1)}%`}/><Line dataKey="value" stroke="#7B52D9" strokeWidth={2.5}/></LineChart></ResponsiveContainer></div><p className="report-note">The target line is 9%. Payment timing matters more than total debt alone.</p></div>
      <div className="card report-card"><div className="card-heading-row"><div><span className="eyebrow">Debt trajectory</span><h2>Loan and card balances</h2></div></div><div className="report-chart"><ResponsiveContainer width="100%" height={240}><BarChart data={debt} accessibilityLayer={false} tabIndex={-1}><CartesianGrid vertical={false} stroke="#EEEAE4"/><XAxis dataKey="month" axisLine={false} tickLine={false}/><YAxis axisLine={false} tickLine={false} width={50} tickFormatter={(v)=>`$${Math.round(Number(v)/1000)}k`}/><Tooltip formatter={(v)=>currency(Number(v),'USD',hidden)}/><Bar dataKey="loan" stackId="a" fill="#9CB5F8"/><Bar dataKey="cards" stackId="a" fill="#D07532" radius={[4,4,0,0]}/></BarChart></ResponsiveContainer></div><p className="report-note">Card balances vary with statement timing. The secured auto loan declines steadily.</p></div>
    </section>
  </div></AppShell>;
}
