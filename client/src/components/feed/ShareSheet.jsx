import { useEffect, useState } from 'react';
import Modal from '../common/Modal';
import Icon from '../common/Icon';
import { fileUrl } from '../../api/client';
import { shareText, whatsappShareUrl } from '../../utils/share';

// Downloaded preview files, kept for this visit so sharing the same story again is instant.
const fileCache = new Map();

/** Can this browser share a video file into apps like WhatsApp? (Mobile Chrome / Safari can.) */
export function canShareVideo() {
  try {
    const probe = new File([new Blob()], 'story.mp4', { type: 'video/mp4' });
    return Boolean(navigator.canShare?.({ files: [probe] }));
  } catch {
    return false;
  }
}

async function downloadPreview(story, onProgress) {
  if (fileCache.has(story.id)) return fileCache.get(story.id);
  const res = await fetch(fileUrl(story.previewVideo));
  if (!res.ok || !res.body) throw new Error('download failed');
  const total = Number(res.headers.get('content-length')) || 0;
  const reader = res.body.getReader();
  const chunks = [];
  let loaded = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    loaded += value.length;
    if (total) onProgress(Math.round((loaded / total) * 100));
  }
  const safeTitle = story.title.replace(/[^\p{L}\p{N} _-]+/gu, '').trim().slice(0, 60) || 'story';
  const file = new File(chunks, `${safeTitle}.mp4`, { type: 'video/mp4' });
  fileCache.set(story.id, file);
  return file;
}

/**
 * Share a story as a real video (its 1-minute preview) with the text + link in the same message.
 * The video is downloaded first; then one tap opens the phone's share menu (WhatsApp etc.).
 * The phone needs that second tap: browsers only open the share menu straight after a tap.
 */
export default function ShareSheet({ story, onClose }) {
  const [state, setState] = useState({ step: 'loading', progress: 0 });

  useEffect(() => {
    let alive = true;
    downloadPreview(story, (progress) => alive && setState({ step: 'loading', progress }))
      .then((file) => alive && setState({ step: 'ready', file }))
      .catch(() => alive && setState({ step: 'failed' }));
    return () => {
      alive = false;
    };
  }, [story]);

  const linkOnly = () => {
    window.open(whatsappShareUrl(story), '_blank', 'noopener');
    onClose();
  };

  const shareVideo = async () => {
    try {
      await navigator.share({ files: [state.file], text: shareText(story), title: story.title });
      onClose();
    } catch (err) {
      if (err?.name !== 'AbortError') setState({ step: 'failed' });
    }
  };

  return (
    <Modal open onClose={onClose} title="Share this story" size="max-w-sm">
      <div className="p-5 text-center sm:p-6">
        {state.step === 'loading' && (
          <>
            <p className="text-sm text-ink/70">Preparing the video…</p>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-primary-900/10">
              <div className="h-full rounded-full bg-[#25D366] transition-[width]" style={{ width: `${state.progress || 5}%` }} />
            </div>
          </>
        )}
        {state.step === 'ready' && (
          <button
            onClick={shareVideo}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-5 py-3 font-semibold text-white hover:bg-[#1ebe5a]"
          >
            <Icon name="whatsapp" className="h-5 w-5" /> Share video on WhatsApp
          </button>
        )}
        {state.step === 'failed' && <p className="text-sm text-ink/70">The video could not be prepared. You can still share the link.</p>}
        <button onClick={linkOnly} className="mt-4 text-sm font-medium text-primary-800 hover:underline">
          Share link only
        </button>
      </div>
    </Modal>
  );
}
