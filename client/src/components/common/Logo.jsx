import { Link } from 'react-router-dom';

export function CrescentMark({ className = 'h-9 w-9' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="16" fill="#0b3d36" />
      <path d="M38 14a18 18 0 1 0 12 31.5A15 15 0 1 1 38 14z" fill="#d4a945" />
      <path d="M45 20l1.8 4.2 4.5.4-3.4 3 1 4.4-3.9-2.3-3.9 2.3 1-4.4-3.4-3 4.5-.4z" fill="#d4a945" />
    </svg>
  );
}

// compact: hide the name on small phones (icon only) so crowded headers still fit.
// true = below 420px, 'xs' = only below 360px.
export default function Logo({ to = '/', name = 'Fudhras', light = false, compact = false }) {
  return (
    <Link to={to} className="flex min-w-0 shrink-0 items-center gap-2.5">
      <CrescentMark className="h-9 w-9 shrink-0" />
      <span
        className={`truncate font-heading text-lg font-bold tracking-tight ${compact === 'xs' ? 'hidden min-[360px]:inline' : compact ? 'hidden min-[420px]:inline' : ''} ${
          light ? 'text-white' : 'text-primary-900'
        }`}
      >
        {name}
      </span>
    </Link>
  );
}
