import Thumbnail from '../common/Thumbnail';
import Icon from '../common/Icon';
import { fileUrl } from '../../api/client';

// The card always shows the category's preview video (muted, looping) instead of a cover image.
export default function CategoryPreviewCard({ category, onPreview }) {
  const hasPreview = Boolean(category.previewVideo);
  return (
    <button
      type="button"
      onClick={() => onPreview(category)}
      className="group card flex flex-col justify-start overflow-hidden p-2 text-left sm:p-3 transition hover:-translate-y-0.5 hover:shadow-lg"
    >
      <div className="relative aspect-[4/5] rounded-lg overflow-hidden bg-primary-950">
        {hasPreview ? (
          <video
            src={fileUrl(category.previewVideo)}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            disablePictureInPicture
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <Thumbnail src={category.thumbnail} alt={category.name} className="transition duration-500 group-hover:scale-105" />
        )}
        <span className="absolute inset-0 flex items-center justify-center bg-primary-950/0 transition group-hover:bg-primary-950/30">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/90 text-primary-900 opacity-0 shadow-lg transition group-hover:opacity-100">
            <Icon name="play" className="ml-0.5 h-6 w-6" />
          </span>
        </span>
      </div>
      <div className="px-1 pt-3 pb-1 sm:pt-4">
        <div className="flex flex-wrap items-center justify-between gap-1.5 sm:gap-2">
          <h3 className="min-w-0 text-sm leading-snug font-bold sm:text-base">{category.name}</h3>
          <span className="shrink-0 rounded-full bg-gold-50 px-2 py-0.5 text-[11px] sm:px-2.5 sm:text-xs font-medium text-gold-600">
            {category.videoCount} {category.videoCount === 1 ? 'story' : 'stories'}
          </span>
        </div>
        {category.description && <p className="mt-1 line-clamp-2 text-xs text-ink/60 sm:text-sm">{category.description}</p>}
      </div>
    </button>
  );
}
