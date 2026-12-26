// Decorative Islamic elements (pure SVG, no images needed).

export function Lantern({ className = 'h-28 w-10', delay = '0s' }) {
  return (
    <svg viewBox="0 0 40 120" className={className} style={{ animationDelay: delay }} aria-hidden="true">
      <line x1="20" y1="0" x2="20" y2="40" stroke="#d4a945" strokeWidth="1" />
      <path d="M14 40h12l3 6H11z" fill="#d4a945" />
      <path d="M11 46h18l4 30-4 18H11l-4-18z" fill="#d4a945" fillOpacity="0.18" stroke="#d4a945" strokeWidth="1.5" />
      <path d="M20 46v48M9 72h22" stroke="#d4a945" strokeWidth="1" strokeOpacity="0.6" />
      <ellipse cx="20" cy="70" rx="4" ry="7" fill="#f1d896" />
      <path d="M11 94h18l-3 6H14z" fill="#d4a945" />
      <circle cx="20" cy="104" r="2" fill="#d4a945" />
    </svg>
  );
}

export function StarDivider({ className = '' }) {
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
      <span className="h-px w-12 bg-gold-400/60" />
      <svg viewBox="0 0 24 24" className="h-4 w-4 text-gold-400">
        <path d="M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z" fill="currentColor" />
      </svg>
      <span className="h-px w-12 bg-gold-400/60" />
    </div>
  );
}

export function SectionHeading({ eyebrow, title, text, light = false }) {
  return (
    <div className="mx-auto mb-8 max-w-2xl text-center sm:mb-10">
      {eyebrow && (
        <p className={`text-xs font-semibold tracking-[0.2em] uppercase ${light ? 'text-gold-300' : 'text-gold-500'}`}>{eyebrow}</p>
      )}
      <h2 className={`mt-2 text-2xl font-bold sm:text-3xl lg:text-4xl ${light ? 'text-white' : ''}`}>{title}</h2>
      <StarDivider className="mt-4" />
      {text && <p className={`mt-4 text-sm sm:text-base ${light ? 'text-white/70' : 'text-ink/60'}`}>{text}</p>}
    </div>
  );
}
