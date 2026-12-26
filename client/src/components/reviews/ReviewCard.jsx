import StarRating from '../common/StarRating';
import { formatDate, initials } from '../../utils/format';

export default function ReviewCard({ review }) {
  return (
    <figure className="card flex h-full flex-col p-5 sm:p-6">
      <StarRating value={review.rating} />
      <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-ink/75">“{review.comment}”</blockquote>
      <figcaption className="mt-5 flex items-center gap-3 border-t border-primary-900/5 pt-4">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-50 text-xs font-bold text-primary-800">
          {initials(review.name)}
        </span>
        <div>
          <p className="text-sm font-semibold text-primary-900">{review.name}</p>
          <p className="text-xs text-ink/45">{formatDate(review.createdAt)}</p>
        </div>
      </figcaption>
    </figure>
  );
}
