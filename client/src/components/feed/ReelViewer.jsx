import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import ReelItem from './ReelItem';
import CommentsSheet from './CommentsSheet';
import ShareSheet, { canShareVideo } from './ShareSheet';
import Icon from '../common/Icon';
import { publicApi } from '../../api/services';
import { whatsappShareUrl } from '../../utils/share';

/**
 * Full-screen, swipe-up story player (Instagram Reels style). It holds every category's stories in
 * order, so scrolling past the last story of one category goes straight on to the next category.
 * The URL follows the story on screen (/story/:id), so it can be shared or reopened.
 */
export default function ReelViewer({ categories, startIndex, hasAccess, price, onClose, onUpdateStory, onBuy }) {
  const scrollRef = useRef(null);
  const itemRefs = useRef([]);
  const [active, setActive] = useState(startIndex);
  const [muted, setMuted] = useState(false); // the visitor's own choice: sound on by default
  const [soundBlocked, setSoundBlocked] = useState(false); // browser refused sound until a tap
  const blockSound = useCallback(() => setSoundBlocked(true), []);
  const unblockSound = useCallback(() => setSoundBlocked(false), []);
  const [commentsFor, setCommentsFor] = useState(null);
  const [shareFor, setShareFor] = useState(null);
  const stories = useMemo(
    () => categories.flatMap((c) => c.stories.map((story) => ({ story, categoryName: c.name }))),
    [categories]
  );

  // Open at the story that was tapped.
  useLayoutEffect(() => {
    itemRefs.current[startIndex]?.scrollIntoView({ block: 'start' });
  }, [startIndex]);

  // The story that fills most of the screen is the active one.
  useEffect(() => {
    const root = scrollRef.current;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.6) setActive(Number(entry.target.dataset.index));
        }
      },
      { root, threshold: [0.6] }
    );
    itemRefs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, [stories.length]);

  // Keep the address bar on the current story (share/reload opens the same one).
  useEffect(() => {
    const story = stories[active]?.story;
    if (story) window.history.replaceState(window.history.state, '', `/story/${story.id}`);
  }, [active, stories]);

  // Lock the page behind the viewer.
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  const goTo = useCallback((i) => {
    if (i < 0 || i >= stories.length) return;
    itemRefs.current[i]?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }, [stories.length]);

  useEffect(() => {
    const onKey = (e) => {
      if (commentsFor || shareFor) return;
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowDown') {
        e.preventDefault();
        goTo(active + 1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        goTo(active - 1);
      } else if (e.key === 'm') setMuted((m) => !m);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [active, commentsFor, shareFor, goTo, onClose]);

  // Optimistic like; the server's count wins when it answers.
  const like = async (story, force) => {
    const liked = force === true ? true : !story.liked;
    if (liked === story.liked) return;
    onUpdateStory(story.id, { liked, likes: Math.max(0, story.likes + (liked ? 1 : -1)) });
    try {
      const res = await publicApi.setLike(story.id, liked);
      onUpdateStory(story.id, { liked: res.liked, likes: res.likes });
    } catch {
      onUpdateStory(story.id, { liked: story.liked, likes: story.likes });
    }
  };

  // Phones: share the preview as a real video with the text + link. Elsewhere: text + link on WhatsApp.
  const share = (story) =>
    story.previewVideo && canShareVideo() ? setShareFor(story) : window.open(whatsappShareUrl(story), '_blank', 'noopener');

  return (
    <div className="fixed inset-0 z-[60] bg-black">
      <div ref={scrollRef} className="no-scrollbar h-full snap-y snap-mandatory overflow-y-scroll overscroll-contain">
        {stories.map(({ story, categoryName }, i) => (
          <section
            key={story.id}
            ref={(el) => (itemRefs.current[i] = el)}
            data-index={i}
            className="h-[100vh] h-[100dvh] snap-start snap-always"
          >
            <ReelItem
              story={story}
              categoryName={categoryName}
              active={i === active}
              near={Math.abs(i - active) <= 1}
              muted={muted}
              setMuted={setMuted}
              soundBlocked={soundBlocked}
              onSoundBlocked={blockSound}
              onSoundUnblocked={unblockSound}
              hasAccess={hasAccess}
              price={price}
              onLike={(force) => like(story, force)}
              onComment={() => setCommentsFor(story)}
              onShare={() => share(story)}
              onBuy={onBuy}
              onClose={onClose}
            />
          </section>
        ))}
      </div>


      {/* Desktop: arrows to move between stories */}
      <div className="absolute top-1/2 right-6 z-10 hidden -translate-y-1/2 flex-col gap-3 md:flex">
        <button
          onClick={() => goTo(active - 1)}
          disabled={active === 0}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 disabled:opacity-30"
          aria-label="Previous story"
        >
          <Icon name="arrowLeft" className="h-5 w-5 rotate-90" />
        </button>
        <button
          onClick={() => goTo(active + 1)}
          disabled={active === stories.length - 1}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 disabled:opacity-30"
          aria-label="Next story"
        >
          <Icon name="arrowLeft" className="h-5 w-5 -rotate-90" />
        </button>
      </div>

      {shareFor && <ShareSheet story={shareFor} onClose={() => setShareFor(null)} />}

      {commentsFor && (
        <CommentsSheet
          story={stories.find((s) => s.story.id === commentsFor.id)?.story || commentsFor}
          onClose={() => setCommentsFor(null)}
          onCountChange={(total) => onUpdateStory(commentsFor.id, { comments: total })}
        />
      )}
    </div>
  );
}
