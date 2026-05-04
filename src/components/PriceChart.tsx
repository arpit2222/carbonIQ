import { useMemo, useState } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  ReferenceLine,
} from 'recharts';
import euaPrices from '../data/euaPrices.json';

type Range = 30 | 90 | 180;

function linearRegression(data: Array<{ price: number }>) {
  const n = data.length;
  const xs = data.map((_, i) => i);
  const ys = data.map(d => d.price);
  const sumX = xs.reduce((a, b) => a + b, 0);
  const sumY = ys.reduce((a, b) => a + b, 0);
  const sumXY = xs.reduce((a, x, i) => a + x * ys[i], 0);
  const sumXX = xs.reduce((a, x) => a + x * x, 0);
  const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX || 1);
  const intercept = sumY / n - slope * (sumX / n);
  return { slope, intercept };
}

export function PriceChart() {
  const [range, setRange] = useState<Range>(180);
  const data = useMemo(() => (euaPrices as Array<{ date: string; price: number }>).slice(-range), [range]);
  const trend = useMemo(() => linearRegression(data), [data]);
  const chartData = data.map((d, i) => ({
    ...d,
    trend: Number((trend.intercept + trend.slope * i).toFixed(2)),
  }));
  const first = data[0]?.price || 0;
  const last = data[data.length - 1]?.price || 0;
  const change = first ? (((last - first) / first) * 100).toFixed(1) : '0.0';
  const arrow = last >= first ? '↑' : '↓';
  const predicted = Number((trend.intercept + trend.slope * (data.length + 30)).toFixed(2));

  return (
    <div className="rounded-3xl border border-white/5 bg-[#132019] p-5 shadow-xl shadow-black/20">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-sm uppercase tracking-[0.2em] text-slate-400">EUA Market Context</div>
          <h3 className="mt-1 text-2xl font-semibold text-white">Current EUA Price: ${last.toFixed(2)}/tonne {arrow} +{change}% (6mo)</h3>
        </div>
        <div className="flex gap-2">
          {[30, 90, 180].map(r => (
            <button
              key={r}
              onClick={() => setRange(r as Range)}
              className={`rounded-full px-3 py-1 text-sm ${range === r ? 'bg-emerald-500 text-[#071009]' : 'border border-white/10 text-slate-300'}`}
            >
              {r}D
            </button>
          ))}
        </div>
      </div>
      <div className="mt-4 h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <CartesianGrid stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />
            <XAxis
              dataKey="date"
              tickFormatter={value => new Date(String(value)).toLocaleString('en-US', { month: 'short' })}
              tick={{ fill: '#94a3b8', fontSize: 12 }}
            />
            <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} domain={['dataMin - 2', 'dataMax + 2']} />
            <Tooltip
              contentStyle={{ background: '#132019', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 16, color: '#e2e8f0' }}
              labelFormatter={label => `Date: ${label}`}
            />
            <ReferenceLine y={predicted} stroke="#f87171" strokeDasharray="6 6" label={{ value: '30D prediction', position: 'insideTopRight', fill: '#fca5a5' }} />
            <Line type="monotone" dataKey="price" stroke="#34d399" strokeWidth={3} dot={false} />
            <Line type="monotone" dataKey="trend" stroke="#ef4444" strokeDasharray="8 6" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
