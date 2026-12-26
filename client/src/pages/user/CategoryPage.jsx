import { Link, useParams } from 'react-router-dom';
import { libraryApi } from '../../api/services';
import { useFetch } from '../../hooks/useFetch';
import VideoCard from '../../components/video/VideoCard';
import ProgressBar from '../../components/video/ProgressBar';
import EmptyState from '../../components/common/EmptyState';
import Alert from '../../components/common/Alert';
import Icon from '../../components/common/Icon';
import { PageLoader } from '../../components/common/Spinner';

export default function CategoryPage() {
  const { slug } = useParams();
  const { data, error, loading } = useFetch(() => libraryApi.category(slug), [slug]);

  if (loading) return <PageLoader />;
  if (error) return <Alert>{error}</Alert>;

  const { category, videos } = data;
  const completed = videos.filter((v) => v.completed).length;

  return (
    <div>
      <Link to="/dashboard" className="inline-flex items-center gap-1.5 text-sm text-ink/55 hover:text-primary-900">
        <Icon name="arrowLeft" className="h-4 w-4" /> All categories
      </Link>
      <div className="mt-4 mb-6 flex flex-col sm:mb-8 justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">{category.name}</h1>
          {category.description && <p className="mt-1 max-w-2xl text-ink/60">{category.description}</p>}
        </div>
        <div className="w-full sm:w-56">
          <ProgressBar value={completed} total={videos.length} />
        </div>
      </div>

      {videos.length ? (
        <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {videos.map((v, i) => (
            <VideoCard key={v.id} video={v} index={i} />
          ))}
        </div>
      ) : (
        <EmptyState title="No stories yet" text="Stories for this collection are coming soon." />
      )}
    </div>
  );
}
