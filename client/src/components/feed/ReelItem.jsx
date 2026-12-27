import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../common/Icon";
import Button from "../common/Button";
import Spinner from "../common/Spinner";
import { apiUrl, fileUrl } from "../../api/client";
import { libraryApi } from "../../api/services";
import { compactCount, formatINR } from "../../utils/format";

const PREVIEW_LIMIT = 60; // seconds visitors can watch before the paywall
const DOUBLE_TAP_MS = 280;

/**
 * One full-screen story in the reel viewer.
 * Visitors watch the 60 s preview, then see the "unlock" screen; members get the full video.
 */
export default function ReelItem({
  story,
  onClose,
  categoryName,
  active,
  near,
  muted,
  setMuted,
  soundBlocked,
  onSoundBlocked,
  onSoundUnblocked,
  hasAccess,
  price,
  onLike,
  onComment,
  onShare,
  onBuy,
}) {
  const videoRef = useRef(null);
  const tapRef = useRef({ last: 0, timer: null });
  const unblockTapRef = useRef(false);
  const completedRef = useRef(false);
  const [full, setFull] = useState(null); // member: { src } | { error }
  const [locked, setLocked] = useState(false);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [waiting, setWaiting] = useState(false);
  const [bursts, setBursts] = useState([]);

  // Members: fetch the signed full-video link when this story is on (or next to) the screen.
  useEffect(() => {
    if (!hasAccess || !near || full) return;
    libraryApi
      .video(story.id)
      .then(({ video }) => {
        const src = video.sources.portrait || video.sources.landscape;
        setFull(src ? { src: apiUrl(src) } : { error: true });
      })
      .catch(() => setFull({ error: true }));
  }, [hasAccess, near, full, story.id]);

  const isFull = Boolean(hasAccess && full?.src);
  const src = near
    ? isFull
      ? full.src
      : hasAccess && !full
        ? undefined
        : fileUrl(story.previewVideo)
    : undefined;

  // Play only the story on screen, with sound on by default. A browser blocks sound until the
  // visitor has tapped the page once (e.g. opening a shared link): then it plays muted until the
  // first tap, which turns the sound on. That is not the visitor's choice, so it never sticks.
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (!active) {
      v.pause();
      return;
    }
    if (locked || paused || !src) return;
    v.muted = muted || soundBlocked;
    v.play().catch((err) => {
      if (err?.name === "NotAllowedError" && !v.muted) {
        onSoundBlocked();
        v.muted = true;
        v.play().catch(() => {});
      }
    });
  }, [active, src, locked, paused, muted, soundBlocked, onSoundBlocked]);

  // Any tap while sound is blocked turns it on (the tap is what the browser waits for).
  const unblockOnTap = () => {
    if (!soundBlocked || !active) return;
    unblockTapRef.current = true;
    setTimeout(() => (unblockTapRef.current = false), 0);
    const v = videoRef.current;
    if (v && !muted) {
      v.muted = false;
      v.play().catch(() => {});
    }
    onSoundUnblocked();
  };

  // Bought access while watching: the paywall lifts and the full story takes over.
  useEffect(() => {
    if (isFull) setLocked(false);
  }, [isFull]);

  // Leaving a story resets its paused state so it plays again when you come back.
  useEffect(() => {
    if (!active) setPaused(false);
  }, [active]);

  const onTimeUpdate = () => {
    const v = videoRef.current;
    if (!v?.duration) return;
    if (!isFull && v.currentTime >= PREVIEW_LIMIT) {
      v.pause();
      setLocked(true);
    }
    const total = isFull ? v.duration : Math.min(v.duration, PREVIEW_LIMIT);
    setProgress(Math.min(1, v.currentTime / total));
    if (isFull && !completedRef.current && v.currentTime / v.duration >= 0.9) {
      completedRef.current = true;
      libraryApi.complete(story.id).catch(() => {});
    }
  };

  const onEnded = () => {
    if (!isFull) setLocked(true);
    else setPaused(true);
  };

  const replay = () => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = 0;
    setLocked(false);
    setPaused(false);
    v.play().catch(() => {});
  };

  const togglePause = () => {
    const v = videoRef.current;
    if (!v || locked) return;
    if (v.paused) {
      if (v.ended) v.currentTime = 0;
      setPaused(false);
      v.play().catch(() => {});
    } else {
      setPaused(true);
      v.pause();
    }
  };

  // Single tap: pause/play. Double tap: like (never unlike), with a heart burst where you tapped.
  const onTap = (e) => {
    if (unblockTapRef.current) return; // this tap just turned the sound on: don't also pause
    const now = Date.now();
    const t = tapRef.current;
    if (now - t.last < DOUBLE_TAP_MS) {
      clearTimeout(t.timer);
      t.last = 0;
      const rect = e.currentTarget.getBoundingClientRect();
      const burst = {
        id: now,
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };
      setBursts((b) => [...b, burst]);
      setTimeout(
        () => setBursts((b) => b.filter((x) => x.id !== burst.id)),
        900,
      );
      onLike(true);
      return;
    }
    t.last = now;
    t.timer = setTimeout(togglePause, DOUBLE_TAP_MS);
  };

  useEffect(() => () => clearTimeout(tapRef.current.timer), []);

  return (
    <div
      className="flex h-full w-full items-start justify-center bg-black select-none"
      onClickCapture={unblockOnTap}
    >
      {/* Exact 9:16 frame (1080x1920 stories fill it with no cropping); pinned to the top, so taller phones get spare space only below it */}
      <div className="relative aspect-[9/16] max-h-full w-full max-w-[calc(100dvh*9/16)] overflow-hidden bg-black">
        {/* Video + tap layer */}
        <div className="absolute inset-0" onClick={onTap}>
          {story.thumbnail && !src && (
            <img
              src={fileUrl(story.thumbnail)}
              alt=""
              className="h-full w-full object-contain opacity-60"
            />
          )}
          {src && (
            <video
              ref={videoRef}
              key={src}
              src={src}
              poster={story.thumbnail ? fileUrl(story.thumbnail) : undefined}
              playsInline
              preload={active ? "auto" : "metadata"}
              controlsList="nodownload noplaybackrate"
              disablePictureInPicture
              onContextMenu={(e) => e.preventDefault()}
              onTimeUpdate={onTimeUpdate}
              onEnded={onEnded}
              onWaiting={() => setWaiting(true)}
              onPlaying={() => setWaiting(false)}
              className="h-full w-full object-contain"
            />
          )}
          {(waiting || (hasAccess && !full && near)) && active && !locked && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-white/80">
              <Spinner className="h-9 w-9" />
            </div>
          )}
          {paused && !locked && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-sm">
                <Icon name="play" className="ml-1 h-8 w-8" />
              </span>
            </div>
          )}
          {bursts.map((b) => (
            <Icon
              key={b.id}
              name="heartFilled"
              className="heart-burst pointer-events-none absolute h-24 w-24 text-red-500 drop-shadow-lg"
              style={{ left: b.x - 48, top: b.y - 48 }}
            />
          ))}
        </div>

        {/* Bottom gradient + story info */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
        <div className="pointer-events-none absolute right-16 bottom-0 left-0 p-4 pb-[max(2.5rem,calc(1rem+env(safe-area-inset-bottom)))] text-white">
          <p className="text-xs font-semibold tracking-wide text-gold-300 uppercase">
            {categoryName}
          </p>
          <h2 className="mt-1 text-lg leading-snug font-bold text-white drop-shadow">
            {story.title}
          </h2>
          {story.description && (
            <p className="mt-1 line-clamp-2 text-sm text-white/80">
              {story.description}
            </p>
          )}
          {!hasAccess && (
            <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-medium backdrop-blur-sm">
              <Icon name="lock" className="h-3.5 w-3.5" /> Free 1-minute preview
            </p>
          )}
        </div>

        {/* Right action rail */}
        {/* Bottom lines up with the title/description on the left */}
        <div className="absolute right-2 bottom-0 flex flex-col items-center gap-5 p-4 pr-0 pb-[max(2.5rem,calc(1rem+env(safe-area-inset-bottom)))] text-white">
          <RailButton
            label={story.liked ? "Unlike" : "Like"}
            count={story.likes}
            onClick={() => onLike()}
          >
            <Icon
              name={story.liked ? "heartFilled" : "heart"}
              className={`h-8 w-8 transition-transform active:scale-125 ${story.liked ? "text-red-500" : ""}`}
              strokeWidth={2}
            />
          </RailButton>
          <RailButton
            label="Comments"
            count={story.comments}
            onClick={onComment}
          >
            <Icon name="comment" className="h-8 w-8" strokeWidth={2} />
          </RailButton>
          <RailButton label="Share on WhatsApp" text="Share" onClick={onShare}>
            <Icon name="share" className="h-7 w-7" strokeWidth={2} />
          </RailButton>
        </div>

        {/* Progress */}
        <div className="absolute inset-x-0 bottom-0 h-0.5 bg-white/20">
          <div
            className="h-full bg-white/90 transition-[width] duration-200"
            style={{ width: `${progress * 100}%` }}
          />
        </div>

        {/* Back (top-left) and sound (top-right), on the video in the same row. Above the paywall too. */}
        <button
          onClick={onClose}
          className="absolute top-[max(0.75rem,env(safe-area-inset-top))] left-3 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-sm"
          aria-label="Close"
        >
          <Icon name="arrowLeft" className="h-5 w-5" />
        </button>
        <button
          onClick={() => !unblockTapRef.current && setMuted(!muted)}
          className="absolute top-[max(0.75rem,env(safe-area-inset-top))] right-3 flex h-10 w-10 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-sm"
          aria-label={muted || soundBlocked ? "Turn sound on" : "Mute"}
        >
          <Icon name={muted || soundBlocked ? "mute" : "volume"} className="h-5 w-5" />
        </button>
        {soundBlocked && active && !muted && !locked && (
          <span className="pointer-events-none absolute top-[max(0.75rem,env(safe-area-inset-top))] left-1/2 flex h-10 -translate-x-1/2 items-center gap-1.5 rounded-full bg-black/55 px-3.5 text-xs font-semibold text-white backdrop-blur-sm">
            <Icon name="volume" className="h-4 w-4" /> Tap for sound
          </span>
        )}

        {/* Paywall after the preview */}
        {locked && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-primary-950/85 px-8 text-center text-white backdrop-blur-sm">
            <span className="arch flex h-16 w-14 items-end justify-center bg-gold-400 pb-3 text-primary-950">
              <Icon name="lock" className="h-6 w-6" />
            </span>
            <h3 className="mt-5 text-xl font-bold text-white">
              Enjoyed the preview?
            </h3>
            <p className="mt-2 max-w-xs text-sm text-white/75">
              Get lifetime access to watch{" "}
              <strong className="text-white">{story.title}</strong> and every
              other story in full.
            </p>
            <Button
              variant="gold"
              size="lg"
              className="mt-6 w-full max-w-xs"
              onClick={onBuy}
            >
              Unlock all stories{price ? ` · ${formatINR(price)}` : ""}
            </Button>
            <button
              onClick={replay}
              className="mt-4 inline-flex items-center gap-1.5 text-sm text-white/70 hover:text-white"
            >
              <Icon name="replay" className="h-4 w-4" /> Watch preview again
            </button>
            <p className="mt-6 text-xs text-white/55">
              Already a member?{" "}
              <Link
                to="/login"
                state={{ from: `/story/${story.id}` }}
                className="font-semibold text-gold-300 hover:underline"
              >
                Log in
              </Link>
            </p>
          </div>
        )}
        {full?.error && active && (
          <p className="absolute inset-x-6 top-20 rounded-xl bg-black/60 p-3 text-center text-sm text-white">
            This story could not be loaded. Please try again later.
          </p>
        )}
      </div>
    </div>
  );
}

function RailButton({ label, count, text, onClick, children }) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className="flex flex-col items-center gap-1 drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]"
      aria-label={label}
    >
      {children}
      <span className="text-xs font-semibold">
        {text ?? compactCount(count)}
      </span>
    </button>
  );
}
