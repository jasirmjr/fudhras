import { useState } from 'react';
import { formatINR } from '../../utils/format';

/** Single-series bar chart: daily revenue for the last 30 days, with hover tooltip. */
export default function RevenueChart({ data }) {
  const [hover, setHover] = useState(null);
  const max = Math.max(...data.map((d) => d.revenue), 1);
  const total = data.reduce((s, d) => s + d.revenue, 0);
  const sales = data.reduce((s, d) => s + d.sales, 0);
  const label = (iso) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

  return (
    <div className="card p-5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h3 className="text-base font-bold">Daily revenue, last 30 days</h3>
          <p className="text-xs text-ink/50">
            {formatINR(total)} from {sales} purchases
          </p>
        </div>
        <p className="h-5 text-xs text-ink/70">
          {hover !== null && (
            <>
              <span className="font-medium">{label(data[hover].date)}</span> · {formatINR(data[hover].revenue)} ·{' '}
              {data[hover].sales} sales
            </>
          )}
        </p>
      </div>

      <div className="relative mt-5 h-36 sm:h-44 border-b border-primary-900/10" onMouseLeave={() => setHover(null)}>
        <div className="absolute inset-x-0 top-0 border-t border-dashed border-primary-900/8" />
        <span className="absolute -top-2 right-0 bg-white pl-1 text-[10px] text-ink/40">{formatINR(max)}</span>
        <div className="flex h-full items-end gap-[2px]">
          {data.map((d, i) => (
            <div
              key={d.date}
              className="flex h-full flex-1 cursor-default items-end"
              onMouseEnter={() => setHover(i)}
              onClick={() => setHover(i)}
              title={`${label(d.date)}: ${formatINR(d.revenue)} (${d.sales} sales)`}
            >
              <div
                className={`w-full rounded-t-[4px] transition-colors ${hover === i ? 'bg-gold-400' : 'bg-primary-600'}`}
                style={{ height: d.revenue ? `${Math.max((d.revenue / max) * 100, 2)}%` : '0%' }}
              />
            </div>
          ))}
        </div>
      </div>
      <div className="mt-1.5 flex justify-between text-[10px] text-ink/40">
        <span>{label(data[0]?.date)}</span>
        <span>{label(data[data.length - 1]?.date)}</span>
      </div>
    </div>
  );
}
