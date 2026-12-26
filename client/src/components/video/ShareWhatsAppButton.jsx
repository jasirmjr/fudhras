import Icon from '../common/Icon';
import { whatsappShareUrl } from '../../utils/share';

/** Receivers of the link only see the preview page and must purchase to watch fully. */
export default function ShareWhatsAppButton({ video, compact = false }) {
  const share = (e) => {
    // The button can sit inside a card link: don't trigger the card.
    e.preventDefault();
    e.stopPropagation();
    window.open(whatsappShareUrl(video), '_blank', 'noopener');
  };

  return (
    <button
      type="button"
      onClick={share}
      title="Share on WhatsApp"
      className={
        compact
          ? 'flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-white shadow hover:bg-[#1ebe5a]'
          : 'inline-flex items-center justify-center gap-2 rounded-xl bg-[#25D366] px-3 py-2.5 text-sm whitespace-nowrap sm:px-4 font-medium text-white hover:bg-[#1ebe5a]'
      }
    >
      <Icon name="whatsapp" className="h-5 w-5" />
      {!compact && (
        <>
          <span className="sm:hidden">Share</span>
          <span className="hidden sm:inline">Share on WhatsApp</span>
        </>
      )}
    </button>
  );
}
