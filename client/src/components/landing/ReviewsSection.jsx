import ReviewCard from '../reviews/ReviewCard';
import { SectionHeading } from '../common/Decor';

export default function ReviewsSection({ reviews }) {
  return (
    <section id="reviews" className="section-y scroll-mt-20 bg-sand/60">
      <div className="container-page">
        <SectionHeading eyebrow="Reviews" title="What families say" text="Reviews are written only by verified members." />
        {reviews.length ? (
          <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
            {reviews.map((r) => (
              <ReviewCard key={r.id} review={r} />
            ))}
          </div>
        ) : (
          <p className="text-center text-sm text-ink/50">No reviews yet. Members can share theirs from the dashboard.</p>
        )}
      </div>
    </section>
  );
}
