const STYLES = {
  error: 'border-red-200 bg-red-50 text-red-700',
  success: 'border-primary-200 bg-primary-50 text-primary-800',
  info: 'border-gold-200 bg-gold-50 text-gold-600',
};

export default function Alert({ type = 'error', children, className = '' }) {
  if (!children) return null;
  return <div className={`rounded-xl border px-4 py-3 text-sm ${STYLES[type]} ${className}`}>{children}</div>;
}
