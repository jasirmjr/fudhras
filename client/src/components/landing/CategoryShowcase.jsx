import { useState } from 'react';
import CategoryPreviewCard from './CategoryPreviewCard';
import Modal from '../common/Modal';
import Button from '../common/Button';
import EmptyState from '../common/EmptyState';
import { SectionHeading } from '../common/Decor';
import { fileUrl } from '../../api/client';

export default function CategoryShowcase({ categories, onBuy }) {
  const [active, setActive] = useState(null);

  return (
    <section id="stories" className="container-page section-y scroll-mt-20">
      <SectionHeading
        eyebrow="Story collections"
        title="Explore every category"
        text="Tap any collection to watch a free preview. Members unlock every full story."
      />

      {categories.length ? (
        <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
          {categories.map((c) => (
            <CategoryPreviewCard key={c.id} category={c} onPreview={setActive} />
          ))}
        </div>
      ) : (
        <EmptyState title="New stories coming soon" text="Our first collections are being prepared, in sha Allah." />
      )}

      <Modal open={Boolean(active)} onClose={() => setActive(null)} title={active?.name} size="max-w-2xl">
        {active && (
          <>
            {active.previewVideo && (
              <video
                key={active.id}
                src={fileUrl(active.previewVideo)}
                controls
                autoPlay
                playsInline
                controlsList="nodownload"
                className="max-h-[50vh] max-h-[50dvh] w-full rounded-2xl bg-black"
              />
            )}

            <div className="mt-5">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-bold">Stories in this collection</h4>
                <span className="rounded-full bg-gold-50 px-2.5 py-0.5 text-xs font-medium text-gold-600">
                  {active.videoCount} {active.videoCount === 1 ? 'video' : 'videos'} uploaded
                </span>
              </div>
              {active.videoTitles?.length ? (
                <ol className="mt-3 max-h-48 space-y-1.5 overflow-y-auto pr-1">
                  {active.videoTitles.map((title, i) => (
                    <li key={i} className="flex items-center gap-3 rounded-xl bg-primary-50/60 px-3 py-2 text-sm">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-900 text-xs font-semibold text-white">
                        {i + 1}
                      </span>
                      <span className="truncate">{title}</span>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="mt-3 text-sm text-ink/60">Stories are being added soon, in sha Allah.</p>
              )}
            </div>

            <div className="mt-5 flex flex-col items-stretch justify-between gap-3 text-center sm:flex-row sm:items-center sm:text-left">
              <p className="text-sm text-ink/60">
                This is a preview. Unlock all {active.videoCount} stories in this collection.
              </p>
              <Button
                variant="gold"
                onClick={() => {
                  setActive(null);
                  onBuy();
                }}
              >
                Unlock full stories
              </Button>
            </div>
          </>
        )}
      </Modal>
    </section>
  );
}
