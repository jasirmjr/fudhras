export default function ProgressBar({ value, total, light = false }) {
  const pct = total ? Math.round((value / total) * 100) : 0;
  return (
    <div>
      <div className={`h-1.5 overflow-hidden rounded-full ${light ? 'bg-white/15' : 'bg-primary-900/8'}`}>
        <div className="h-full rounded-full bg-gold-400 transition-all" style={{ width: `${pct}%` }} />
      </div>
      <p className={`mt-1.5 text-xs ${light ? 'text-white/60' : 'text-ink/50'}`}>
        {value} of {total} watched
      </p>
    </div>
  );
}
