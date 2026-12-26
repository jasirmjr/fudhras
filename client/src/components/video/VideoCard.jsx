import { Link } from 'react-router-dom';
import Thumbnail from '../common/Thumbnail';
import Icon from '../common/Icon';
import ShareWhatsAppButton from './ShareWhatsAppButton';

export default function VideoCard({ video, index }) {
  return (
    <Link to={`/dashboard/watch/${video.id}`} className="group card block overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className="relative aspect-video overflow-hidden">
        <Thumbnail src={video.thumbnail} alt={video.title} className="transition duration-500 group-hover:scale-105" />
        <span className="absolute inset-0 flex items-center justify-center opacity-0 transition group-hover:opacity-100">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/90 text-primary-900 shadow-lg">
            <Icon name="play" className="ml-0.5 h-5 w-5" />
          </span>
        </span>
        {video.completed && (
          <span className="absolute top-3 left-3 flex items-center gap-1 rounded-full bg-primary-900/90 px-2.5 py-1 text-xs font-medium text-white">
            <Icon name="check" className="h-3.5 w-3.5 text-gold-300" strokeWidth={2.5} /> Watched
          </span>
        )}
        {video.duration && (
          <span className="absolute right-3 bottom-3 rounded-md bg-black/70 px-1.5 py-0.5 text-xs text-white">{video.duration}</span>
        )}
      </div>
      <div className="flex items-start justify-between gap-3 p-4">
        <div className="min-w-0">
          {index !== undefined && <p className="text-xs font-medium text-gold-500">Story {index + 1}</p>}
          <h3 className="truncate text-sm font-bold">{video.title}</h3>
          {video.description && <p className="mt-0.5 line-clamp-2 text-xs text-ink/55">{video.description}</p>}
        </div>
        <ShareWhatsAppButton video={video} compact />
      </div>
    </Link>
  );
}
