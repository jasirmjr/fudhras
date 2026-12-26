import { Link } from 'react-router-dom';
import Spinner from './Spinner';

const VARIANTS = {
  primary: 'bg-primary-900 text-white hover:bg-primary-800',
  gold: 'bg-gold-400 text-primary-950 hover:bg-gold-300',
  outline: 'border border-primary-900/15 bg-white text-primary-900 hover:bg-primary-50',
  ghost: 'text-primary-900 hover:bg-primary-900/5',
  danger: 'bg-red-600 text-white hover:bg-red-700',
  whatsapp: 'bg-[#25D366] text-white hover:bg-[#1ebe5a]',
};

const SIZES = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2.5 text-sm',
  lg: 'px-6 py-3.5 text-base',
};

export default function Button({
  variant = 'primary',
  size = 'md',
  to,
  href,
  loading = false,
  className = '',
  children,
  ...props
}) {
  const classes = `inline-flex items-center justify-center gap-2 rounded-xl font-medium transition disabled:cursor-not-allowed disabled:opacity-60 ${VARIANTS[variant]} ${SIZES[size]} ${className}`;

  if (to) return <Link to={to} className={classes} {...props}>{children}</Link>;
  if (href) return <a href={href} className={classes} {...props}>{children}</a>;

  return (
    <button className={classes} disabled={loading || props.disabled} {...props}>
      {loading && <Spinner className="h-4 w-4" />}
      {children}
    </button>
  );
}
