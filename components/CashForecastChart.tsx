'use client';

import Link from 'next/link';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  Area,
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceDot,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import { ArrowDownRight, ArrowUpRight, ChevronRight } from 'lucide-react';
import { currency } from '@/data/mock';
import {
  defaultForecast,
  type ForecastMarker,
  type ForecastPoint,
  type ForecastScenario
} from '@/lib/forecast';
import { StatusChip } from '@/components/ui';

function compactMoney(value: number) {
  if (!Number.isFinite(value)) return '—';
  const sign = value < 0 ? '−' : '';
  const absolute = Math.abs(value);
  if (absolute >= 1000) {
    const compact = absolute >= 10000 ? Math.round(absolute / 1000) : Math.round(absolute / 100) / 10;
    return `${sign}$${compact}k`;
  }
  return `${sign}$${Math.round(absolute)}`;
}

const markerColors: Record<ForecastMarker['risk'], string> = {
  protected: '#1F9D68',
  flexible: '#2F62E8',
  cost: '#C68A00',
  material: '#E66A17',
  severe: '#D93A4A',
  underway: '#7B52D9'
};

const scenarioColors: Record<ForecastScenario, string> = {
  expected: '#2F62E8',
  conservative: '#D07532',
  confirmed: '#57544F'
};

const scenarioLabels: Record<ForecastScenario, string> = {
  expected: 'Expected',
  conservative: 'Conservative',
  confirmed: 'Confirmed only'
};

type TooltipEntry = {
  dataKey?: string | number;
  value?: number | string | [number, number];
  payload?: ForecastPoint;
};

function MarkerTooltip({
  active,
  label,
  payload,
  markers,
  scenario
}: {
  active?: boolean;
  label?: string;
  payload?: TooltipEntry[];
  markers: ForecastMarker[];
  scenario: ForecastScenario;
}) {
  if (!active || !label || !payload?.length) return null;

  const point = payload.find((entry) => entry.payload)?.payload;
  const scenarioEntry = payload.find(
    (entry) => String(entry.dataKey) === scenario && typeof entry.value === 'number'
  );
  const fallbackValue = point?.[scenario];
  const balance = typeof scenarioEntry?.value === 'number' ? scenarioEntry.value : fallbackValue;
  if (typeof balance !== 'number' || !Number.isFinite(balance)) return null;

  const dayMarkers = markers.filter((item) => item.dateLabel === label);
  const everydaySpending = point?.predictedSpend ?? 0;

  return (
    <div className="forecast-tooltip">
      <span>{label} · {scenarioLabels[scenario]}</span>
      <strong>{currency(balance, 'USD')}</strong>
      {everydaySpending > 0 && (
        <small>Everyday spending: {currency(everydaySpending, 'USD')}</small>
      )}
      {dayMarkers.length > 0 && (
        <div className="forecast-tooltip-events">
          {dayMarkers.slice(0, 3).map((marker) => {
            const displayAmount = marker.displayAmount ?? marker.amount;
            return <small key={marker.id}>{marker.label} · {displayAmount > 0 ? '+' : ''}{currency(displayAmount, 'USD')}</small>;
          })}
        </div>
      )}
    </div>
  );
}

export function CashForecastChart({
  compact = false,
  scenario = 'expected',
  interactive = false,
  compare = true,
  showSpending = !compact,
  data = defaultForecast.points,
  markers = defaultForecast.markers,
  hidden = false,
  animate = true
}: {
  compact?: boolean;
  scenario?: ForecastScenario;
  interactive?: boolean;
  compare?: boolean;
  showSpending?: boolean;
  data?: ForecastPoint[];
  markers?: ForecastMarker[];
  hidden?: boolean;
  animate?: boolean;
}) {
  const firstMarker = markers[0];
  const [selectedId, setSelectedId] = useState(firstMarker?.id ?? '');
  const chartRootRef = useRef<HTMLDivElement>(null);
  const selected = markers.find((marker) => marker.id === selectedId) ?? firstMarker;
  const selectedDisplayAmount = selected ? (selected.displayAmount ?? selected.amount) : 0;
  const reactId = useId().replace(/:/g, '');
  const gradientId = `cashArea-${reactId}`;
  const confidenceId = `confidenceArea-${reactId}`;
  const xInterval = compact
    ? Math.max(0, Math.floor(data.length / 5) - 1)
    : Math.max(0, Math.floor(data.length / 8) - 1);

  const axisMetrics = useMemo(() => {
    const values: number[] = [];
    for (const point of data) {
      values.push(point[scenario]);
      if (compare && scenario !== 'confirmed') values.push(point.confirmed);
      if (compare && scenario !== 'conservative') values.push(point.conservative);
      if (scenario === 'expected') values.push(point.confidenceBand[0], point.confidenceBand[1]);
    }
    values.push(0, 500);
    const minimum = Math.min(...values);
    const maximum = Math.max(...values);
    const span = Math.max(500, maximum - minimum);
    const padding = span * 0.08;
    const domain: [number, number] = [Math.floor((minimum - padding) / 100) * 100, Math.ceil((maximum + padding) / 100) * 100];
    const widest = [compactMoney(domain[0]), compactMoney(domain[1])].reduce((a, b) => a.length > b.length ? a : b);
    return {
      domain,
      width: Math.max(compact ? 62 : 70, Math.min(compact ? 78 : 88, widest.length * 7 + 22)),
      spendingMax: Math.max(1, ...data.map((point) => point.predictedSpend))
    };
  }, [compare, data, scenario]);

  useEffect(() => {
    const root = chartRootRef.current;
    if (!root) return;

    const removeGeneratedFocusTargets = () => {
      root.querySelectorAll('[tabindex="0"], svg[focusable="true"]').forEach((node) => {
        node.setAttribute('tabindex', '-1');
        node.setAttribute('focusable', 'false');
      });
    };

    removeGeneratedFocusTargets();
    const observer = new MutationObserver(removeGeneratedFocusTargets);
    observer.observe(root, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['tabindex', 'focusable']
    });

    return () => observer.disconnect();
  }, [data, interactive, scenario]);

  const clearChartFocusAfterPointer = () => {
    window.requestAnimationFrame(() => {
      const activeElement = document.activeElement;
      if (activeElement instanceof HTMLElement && chartRootRef.current?.contains(activeElement)) {
        activeElement.blur();
      }
    });
  };

  return (
    <div ref={chartRootRef} className={`forecast-chart-module ${interactive ? 'interactive' : ''}`} onPointerDownCapture={clearChartFocusAfterPointer}>
      <div className={`chart-wrap ${compact ? 'compact-chart' : ''}`}>
        <ResponsiveContainer width="100%" height={compact ? 252 : 322}>
          <ComposedChart
            data={data}
            tabIndex={-1}
            accessibilityLayer={false}
            margin={{
              top: compact ? 14 : 18,
              right: compact ? 12 : 18,
              bottom: compact ? 6 : 8,
              left: 0
            }}
          >
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={scenarioColors[scenario]} stopOpacity={0.18} />
                <stop offset="82%" stopColor={scenarioColors[scenario]} stopOpacity={0.016} />
              </linearGradient>
              <linearGradient id={confidenceId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#9CB5F8" stopOpacity={0.11} />
                <stop offset="100%" stopColor="#9CB5F8" stopOpacity={0.025} />
              </linearGradient>
            </defs>
            <CartesianGrid yAxisId="balance" vertical={false} stroke="#EEEAE4" />
            <XAxis
              dataKey="date"
              axisLine={false}
              tickLine={false}
              tickMargin={10}
              tick={{ fontSize: compact ? 10 : 11, fill: '#77736D' }}
              interval={xInterval}
              padding={{ left: compact ? 4 : 8, right: compact ? 4 : 8 }}
            />
            <YAxis
              yAxisId="balance"
              axisLine={false}
              tickLine={false}
              tickMargin={9}
              tick={{ fontSize: compact ? 10 : 11, fill: '#77736D' }}
              tickFormatter={compactMoney}
              width={axisMetrics.width}
              domain={axisMetrics.domain}
              allowDataOverflow={false}
            />
            {showSpending && (
              <YAxis
                yAxisId="spending"
                orientation="right"
                hide
                domain={[0, axisMetrics.spendingMax * 4.2]}
              />
            )}
            <Tooltip
              cursor={{ stroke: '#9CB5F8', strokeDasharray: '4 4' }}
              content={<MarkerTooltip markers={markers} scenario={scenario} />}
            />
            <ReferenceLine yAxisId="balance" y={500} stroke="#C68A00" strokeDasharray="5 5" strokeOpacity={0.78} />
            <ReferenceLine yAxisId="balance" y={0} stroke="#D93A4A" strokeOpacity={0.5} />
            {showSpending && (
              <Bar
                yAxisId="spending"
                dataKey="predictedSpend"
                fill="#9CB5F8"
                fillOpacity={0.16}
                barSize={compact ? 3 : 5}
                radius={[3, 3, 0, 0]}
                isAnimationActive={animate}
                animationDuration={620}
              />
            )}
            {scenario === 'expected' && (
              <Area
                yAxisId="balance"
                type="monotone"
                dataKey="confidenceBand"
                fill={`url(#${confidenceId})`}
                stroke="none"
                isAnimationActive={animate}
                animationDuration={650}
              />
            )}
            <Area
              yAxisId="balance"
              type="monotone"
              dataKey={scenario}
              fill={`url(#${gradientId})`}
              stroke="none"
              isAnimationActive={animate}
              animationDuration={700}
            />
            {compare && scenario !== 'confirmed' && (
              <Line
                yAxisId="balance"
                type="monotone"
                dataKey="confirmed"
                stroke={scenarioColors.confirmed}
                strokeWidth={1.35}
                strokeOpacity={0.42}
                dot={false}
                isAnimationActive={animate}
                animationDuration={760}
              />
            )}
            {compare && scenario !== 'conservative' && (
              <Line
                yAxisId="balance"
                type="monotone"
                dataKey="conservative"
                stroke={scenarioColors.conservative}
                strokeWidth={1.55}
                strokeOpacity={0.5}
                strokeDasharray="5 5"
                dot={false}
                isAnimationActive={animate}
                animationDuration={820}
              />
            )}
            <Line
              yAxisId="balance"
              type="monotone"
              dataKey={scenario}
              stroke={scenarioColors[scenario]}
              strokeWidth={2.7}
              dot={false}
              activeDot={{ r: 4.5, fill: scenarioColors[scenario], stroke: '#fff', strokeWidth: 2 }}
              isAnimationActive={animate}
              animationDuration={850}
            />
            {interactive && markers.map((marker) => (
              <ReferenceDot
                yAxisId="balance"
                key={marker.id}
                x={marker.dateLabel}
                y={marker.balances[scenario]}
                r={selected?.id === marker.id ? 7 : 5}
                fill={markerColors[marker.risk]}
                stroke="#FFFEFC"
                strokeWidth={selected?.id === marker.id ? 3 : 2}
                className="forecast-event-dot"
                onClick={() => setSelectedId(marker.id)}
              />
            ))}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      <p className="sr-only">Cash balance forecast with a lowest projected balance and clickable markers for known financial events.</p>

      {interactive && selected && (
        <div className="forecast-selected-event" aria-live="polite">
          <span className={`event-direction ${selectedDisplayAmount > 0 ? 'positive' : 'negative'}`}>
            {selectedDisplayAmount > 0 ? <ArrowUpRight size={17} /> : <ArrowDownRight size={17} />}
          </span>
          <div className="selected-event-copy">
            <span>{selected.dateLabel} · {selected.category}</span>
            <strong>{selected.label}</strong>
          </div>
          <div className="selected-event-values">
            <span>{selectedDisplayAmount > 0 ? '+' : ''}{currency(selectedDisplayAmount, 'USD', hidden)}</span>
            <small>{currency(selected.balances[scenario], 'USD', hidden)} projected after</small>
          </div>
          <StatusChip risk={selected.risk} small />
          {selected.route ? (
            <Link href={selected.route} className="selected-event-link" aria-label={`Open ${selected.label}`}>
              <ChevronRight size={18} />
            </Link>
          ) : (
            <span className="selected-event-link muted" aria-hidden="true"><ChevronRight size={18} /></span>
          )}
        </div>
      )}
    </div>
  );
}
