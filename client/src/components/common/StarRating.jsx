import Icon from './Icon';

/** Read-only when onChange is not given. */
export default function StarRating({ value = 0, onChange, size = 'h-4 w-4' }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => {
        const star = (
          <Icon
            name="star"
            className={`${size} ${n <= value ? 'fill-gold-400 text-gold-400' : 'text-ink/20'}`}
            strokeWidth={1.5}
          />
        );
        return onChange ? (
          <button key={n} type="button" onClick={() => onChange(n)} aria-label={`${n} stars`} className="p-0.5">
            {star}
          </button>
        ) : (
          <span key={n}>{star}</span>
        );
      })}
    </div>
  );
}
