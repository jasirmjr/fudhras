import { useEffect, useState } from 'react';
import Icon from '../common/Icon';

/**
 * File picker that shows the current file (if any) and lets the admin replace or remove it.
 * value: File | null (new file), current: existing preview URL, removed: bool
 */
export default function FileField({ label, hint, accept, value, onChange, current, removed, onRemove, kind = 'video', required }) {
  const [localUrl, setLocalUrl] = useState('');

  useEffect(() => {
    if (!value) return setLocalUrl('');
    const url = URL.createObjectURL(value);
    setLocalUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [value]);

  const preview = localUrl || (!removed ? current : '');

  return (
    <div>
      <label className="label">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <div className="rounded-xl border border-dashed border-primary-900/15 bg-cream/50 p-3">
        {preview && (
          <div className="mb-3 overflow-hidden rounded-lg bg-black/5">
            {kind === 'image' ? (
              <img src={preview} alt="" className="max-h-36 w-full object-contain" />
            ) : (
              <video src={preview} controls preload="metadata" className="max-h-44 w-full bg-black" />
            )}
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-primary-900/15 bg-white px-3 py-1.5 text-xs font-medium text-primary-900 hover:bg-primary-50">
            <Icon name="download" className="h-4 w-4 rotate-180" />
            {preview ? 'Replace' : 'Choose file'}
            <input type="file" accept={accept} className="hidden" onChange={(e) => onChange(e.target.files?.[0] || null)} />
          </label>
          {value && <span className="max-w-full min-w-0 truncate text-xs text-ink/60">{value.name}</span>}
          {preview && onRemove && (
            <button
              type="button"
              onClick={() => (value ? onChange(null) : onRemove())}
              className="text-xs font-medium text-red-600 hover:underline"
            >
              Remove
            </button>
          )}
        </div>
        {hint && <p className="mt-2 text-xs text-ink/45">{hint}</p>}
      </div>
    </div>
  );
}
