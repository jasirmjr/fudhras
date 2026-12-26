import { useEffect } from 'react';
import Icon from './Icon';

export default function Modal({ open, onClose, title, children, size = 'max-w-lg' }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center bg-primary-950/50 p-0 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="absolute inset-0" onClick={onClose} />
      <div
        className={`relative max-h-[92vh] max-h-[92dvh] w-full overflow-y-auto overscroll-contain rounded-t-3xl bg-white shadow-xl sm:rounded-3xl ${size}`}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-primary-900/5 bg-white px-4 py-3.5 sm:px-6 sm:py-4">
          <h3 className="min-w-0 truncate text-base font-bold sm:text-lg">{title}</h3>
          <button onClick={onClose} className="shrink-0 rounded-lg p-2 text-ink/50 hover:bg-primary-900/5" aria-label="Close">
            <Icon name="close" />
          </button>
        </div>
        <div className="px-4 py-5 pb-8 sm:px-6 sm:pb-6">{children}</div>
      </div>
    </div>
  );
}
