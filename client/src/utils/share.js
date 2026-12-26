/** WhatsApp share link for a story. Receivers land on the preview-only page. */
export function whatsappShareUrl(video) {
  const link = `${window.location.origin}/story/${video.id}`;
  const text = `Assalamu Alaikum! Watch this beautiful Islamic story for kids: "${video.title}"\n${link}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

/** Institute referral link: opens checkout with the institute code already applied. */
export const instituteLink = (code) => `${window.location.origin}/?institute=${encodeURIComponent(code)}`;
