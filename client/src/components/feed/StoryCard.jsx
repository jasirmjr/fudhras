import { useEffect, useRef, useState } from 'react';
import Thumbnail from '../common/Thumbnail';
import Icon from '../common/Icon';
import { fileUrl } from '../../api/client';
import { compactCount } from '../../utils/format';

/**
 * Portrait story card for the home rows. Its 60 s preview plays muted and loops while the card
 * is on screen, and pauses (and stops downloading) when it scrolls away.
 */
export default function StoryCard({ story, onOpen }) {
  const wrapRef = useRef(null);
  const videoRef = useRef(null);
  const [visible, setVisible] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting && entry.intersectionRatio >= 0.6), {
      threshold: [0, 0.6, 1],
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (visible) v.play().catch(() => {});
    else v.pause();
  }, [visible]);

  return (
    <button
      ref={wrapRef}
      type="button"
      onClick={() => onOpen(story)}
      className="group relative aspect-[9/16] w-[38vw] max-w-[13rem] shrink-0 snap-start overflow-hidden rounded-2xl bg-primary-950 text-left shadow-sm ring-1 ring-primary-900/10 transition hover:-translate-y-0.5 hover:shadow-lg sm:w-44 lg:w-48"
      aria-label={`Watch ${story.title}`}
    >
      <div className={`absolute inset-0 transition-opacity duration-500 ${playing ? 'opacity-0' : 'opacity-100'}`}>
        <Thumbnail src={story.thumbnail} alt="" />
      </div>
      {story.previewVideo && (
        <video
          ref={videoRef}
          src={visible || playing ? fileUrl(story.previewVideo) : undefined}
          poster={story.thumbnail ? fileUrl(story.thumbnail) : undefined}
          muted
          loop
          playsInline
          preload="none"
          disablePictureInPicture
          onPlaying={() => setPlaying(true)}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${playing ? 'opacity-100' : 'opacity-0'}`}
        />
      )}

      {/* Readability gradient + labels, like a reel tile */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 p-2.5 sm:p-3">
        <p className="line-clamp-2 text-[13px] leading-snug font-semibold text-white drop-shadow sm:text-sm">{story.title}</p>
        <p className="mt-1 flex items-center gap-1 text-[11px] text-white/80">
          <Icon name={story.liked ? 'heartFilled' : 'heart'} className={`h-3.5 w-3.5 ${story.liked ? 'text-red-500' : ''}`} />
          {compactCount(story.likes)}
        </p>
      </div>
      <span className="pointer-events-none absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-sm">
        <Icon name="play" className="ml-0.5 h-3.5 w-3.5" />
      </span>
    </button>
  );
}
