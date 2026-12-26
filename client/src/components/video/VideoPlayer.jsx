import { useEffect, useRef, useState } from 'react';
import RatioToggle from './RatioToggle';
import { apiUrl } from '../../api/client';

const STORAGE_KEY = 'noor_ratio';

/**
 * Plays a member video. Switching ratio keeps the current playback position.
 * Calls onCompleted once when ~90% has been watched.
 */
export default function VideoPlayer({ sources, poster, onCompleted, toolbarEnd }) {
  const videoRef = useRef(null);
  const resumeRef = useRef(null);
  const completedRef = useRef(false);

  const available = { portrait: Boolean(sources.portrait), landscape: Boolean(sources.landscape) };
  const pickDefault = () => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && available[saved]) return saved;
    return available.landscape ? 'landscape' : 'portrait';
  };
  const [ratio, setRatio] = useState(pickDefault);

  // New video loaded: reset state.
  useEffect(() => {
    completedRef.current = false;
    setRatio(pickDefault());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sources.portrait, sources.landscape]);

  const switchRatio = (next) => {
    if (next === ratio) return;
    const v = videoRef.current;
    if (v) resumeRef.current = { time: v.currentTime, playing: !v.paused };
    localStorage.setItem(STORAGE_KEY, next);
    setRatio(next);
  };

  const onLoaded = () => {
    const v = videoRef.current;
    if (v && resumeRef.current) {
      v.currentTime = resumeRef.current.time;
      if (resumeRef.current.playing) v.play().catch(() => {});
      resumeRef.current = null;
    }
  };

  const onTimeUpdate = () => {
    const v = videoRef.current;
    if (!completedRef.current && v?.duration && v.currentTime / v.duration >= 0.9) {
      completedRef.current = true;
      onCompleted?.();
    }
  };

  const isPortrait = ratio === 'portrait';

  return (
    <div>
      <div className="-mx-4 flex justify-center bg-primary-950 p-0 sm:mx-0 sm:rounded-3xl sm:p-3">
        <video
          ref={videoRef}
          key={ratio}
          src={apiUrl(sources[ratio])}
          poster={poster}
          controls
          playsInline
          controlsList="nodownload"
          onContextMenu={(e) => e.preventDefault()}
          onLoadedMetadata={onLoaded}
          onTimeUpdate={onTimeUpdate}
          onEnded={() => {
            if (!completedRef.current) {
              completedRef.current = true;
              onCompleted?.();
            }
          }}
          className={`bg-black sm:rounded-2xl ${isPortrait ? 'aspect-[9/16] w-full max-w-[calc(75vh*9/16)] max-w-[calc(75dvh*9/16)]' : 'aspect-video w-full'}`}
        />
      </div>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <RatioToggle value={ratio} onChange={switchRatio} available={available} />
        {toolbarEnd}
      </div>
    </div>
  );
}
