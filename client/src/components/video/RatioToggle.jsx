import Icon from '../common/Icon';

/** One-tap switch between portrait (9:16) and landscape (16:9). */
export default function RatioToggle({ value, onChange, available }) {
  const options = [
    { id: 'landscape', label: 'Landscape', icon: 'landscape' },
    { id: 'portrait', label: 'Portrait', icon: 'portrait' },
  ];
  return (
    <div className="flex w-full rounded-xl border sm:inline-flex sm:w-auto border-primary-900/10 bg-white p-1">
      {options.map((o) => {
        const disabled = !available[o.id];
        return (
          <button
            key={o.id}
            type="button"
            disabled={disabled}
            onClick={() => onChange(o.id)}
            title={disabled ? `${o.label} version not available` : `Switch to ${o.label.toLowerCase()}`}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs sm:flex-none sm:py-1.5 font-medium transition disabled:cursor-not-allowed disabled:opacity-35 ${
              value === o.id ? 'bg-primary-900 text-white' : 'text-ink/70 hover:bg-primary-900/5'
            }`}
          >
            <Icon name={o.icon} className="h-4 w-4" />
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
