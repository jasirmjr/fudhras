const TONES = {
  green: 'bg-primary-50 text-primary-700',
  gold: 'bg-gold-50 text-gold-600',
  gray: 'bg-ink/5 text-ink/55',
  red: 'bg-red-50 text-red-600',
};

export default function Badge({ tone = 'gray', children }) {
  return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${TONES[tone]}`}>{children}</span>;
}
