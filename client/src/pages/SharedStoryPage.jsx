import { Navigate, useParams } from 'react-router-dom';
import { publicApi } from '../api/services';
import { fileUrl } from '../api/client';
import { useFetch } from '../hooks/useFetch';
import { useAuth } from '../context/AuthContext';
import { useCheckout } from '../context/CheckoutContext';
import PublicNavbar from '../components/layout/PublicNavbar';
import Button from '../components/common/Button';
import Icon from '../components/common/Icon';
import Thumbnail from '../components/common/Thumbnail';
import EmptyState from '../components/common/EmptyState';
import { PageLoader } from '../components/common/Spinner';

/** Page opened from a WhatsApp share: preview only, full story needs purchase. */
export default function SharedStoryPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { openCheckout } = useCheckout();
  const { data, error, loading } = useFetch(() => publicApi.videoPreview(id), [id]);

  // Members go straight to the full story.
  if (user?.hasAccess) return <Navigate to={`/dashboard/watch/${id}`} replace />;
  if (loading) return <PageLoader />;

  const video = data?.video;

  return (
    <>
      <PublicNavbar />
      <main className="container-page max-w-3xl py-6 sm:py-10">
        {error || !video ? (
          <EmptyState title="Story not found" text="This story may have been removed." action={<Button to="/">Browse all stories</Button>} />
        ) : (
          <>
            {video.category && (
              <p className="text-xs font-semibold tracking-[0.2em] text-gold-500 uppercase">{video.category.name}</p>
            )}
            <h1 className="mt-2 text-2xl font-bold sm:text-3xl">{video.title}</h1>
            {video.description && <p className="mt-2 text-ink/65">{video.description}</p>}

            <div className="mt-5 overflow-hidden rounded-2xl bg-primary-950 p-1.5 sm:mt-6 sm:rounded-3xl sm:p-2">
              {video.previewVideo ? (
                <video
                  src={fileUrl(video.previewVideo)}
                  poster={video.thumbnail ? fileUrl(video.thumbnail) : undefined}
                  controls
                  playsInline
                  controlsList="nodownload"
                  className="aspect-video w-full rounded-2xl bg-black"
                />
              ) : (
                <div className="aspect-video overflow-hidden rounded-2xl">
                  <Thumbnail src={video.thumbnail} alt={video.title} />
                </div>
              )}
            </div>

            <div className="card pattern-islamic-light mt-6 flex flex-col items-center gap-4 p-5 text-center sm:flex-row sm:p-6 sm:text-left">
              <span className="arch flex h-14 w-12 shrink-0 items-end justify-center bg-primary-900 pb-3 text-gold-300">
                <Icon name="lock" className="h-5 w-5" />
              </span>
              <div className="flex-1">
                <h2 className="text-lg font-bold">You're watching a preview</h2>
                <p className="text-sm text-ink/60">Get lifetime access to watch this full story and every other story in the library.</p>
              </div>
              <Button variant="gold" onClick={openCheckout} className="w-full shrink-0 sm:w-auto">Unlock full story</Button>
            </div>
            <p className="mt-4 text-center text-sm text-ink/50">
              Already a member? <Button to="/login" variant="ghost" size="sm">Log in</Button>
            </p>
          </>
        )}
      </main>
    </>
  );
}
