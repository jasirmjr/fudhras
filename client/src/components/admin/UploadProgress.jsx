export default function UploadProgress({ value }) {
  if (value === null || value === undefined) return null;
  return (
    <div>
      <div className="h-2 overflow-hidden rounded-full bg-primary-900/8">
        <div className="h-full rounded-full bg-primary-600 transition-all" style={{ width: `${value}%` }} />
      </div>
      <p className="mt-1 text-xs text-ink/55">{value < 100 ? `Uploading… ${value}%` : 'Processing…'}</p>
    </div>
  );
}
