import { Link, useParams } from 'react-router-dom';
import { libraryApi } from '../../api/services';
import { fileUrl } from '../../api/client';
import { useFetch } from '../../hooks/useFetch';
import VideoPlayer from '../../components/video/VideoPlayer';
import ShareWhatsAppButton from '../../components/video/ShareWhatsAppButton';
import Thumbnail from '../../components/common/Thumbnail';
import Alert from '../../components/common/Alert';
import Icon from '../../components/common/Icon';
import Button from '../../components/common/Button';
import { PageLoader } from '../../components/common/Spinner';

export default function WatchPage() {
  const { id } = useParams();
  const { data, error, loading, setData } = useFetch(() => libraryApi.video(id), [id]);

  if (loading) return <PageLoader />;
  if (error) return <Alert>{error}</Alert>;

  const { video, playlist } = data;
  const index = playlist.findIndex((v) => v.id === video.id);
  const next = playlist[index + 1];

  const setCompleted = (completed) =>
    setData((d) => ({
      ...d,
      video: { ...d.video, completed },
      playlist: d.playlist.map((v) => (v.id === d.video.id ? { ...v, completed } : v)),
    }));

  const markDone = async () => {
    if (video.completed) return;
    setCompleted(true);
    libraryApi.complete(video.id).catch(() => setCompleted(false));
  };

  const toggleDone = async () => {
    const nextState = !video.completed;
    setCompleted(nextState);
    try {
      await (nextState ? libraryApi.complete(video.id) : libraryApi.uncomplete(video.id));
    } catch {
      setCompleted(!nextState);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-8 xl:grid-cols-[minmax(0,1fr)_340px]">
      <div className="min-w-0">
        <Link
          to={`/dashboard/category/${video.category.slug}`}
          className="inline-flex items-center gap-1.5 text-sm text-ink/55 hover:text-primary-900"
        >
          <Icon name="arrowLeft" className="h-4 w-4" /> {video.category.name}
        </Link>

        <div className="mt-4">
          <VideoPlayer
            sources={video.sources}
            poster={video.thumbnail ? fileUrl(video.thumbnail) : undefined}
            onCompleted={markDone}
            toolbarEnd={
              <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap">
                <Button variant={video.completed ? 'primary' : 'outline'} onClick={toggleDone}>
                  <Icon name={video.completed ? 'checkCircle' : 'check'} className="h-4 w-4" />
                  {video.completed ? 'Watched' : 'Mark as watched'}
                </Button>
                <ShareWhatsAppButton video={video} />
              </div>
            }
          />
        </div>

        <h1 className="mt-5 text-xl font-bold sm:mt-6 sm:text-2xl">{video.title}</h1>
        {video.description && <p className="mt-2 leading-relaxed text-ink/65">{video.description}</p>}

        {next && (
          <Link to={`/dashboard/watch/${next.id}`} className="card mt-6 flex items-center justify-between gap-4 p-4 hover:bg-primary-50/50">
            <div className="min-w-0">
              <p className="text-xs text-ink/50">Up next</p>
              <p className="truncate font-semibold text-primary-900">{next.title}</p>
            </div>
            <Icon name="arrowRight" className="h-5 w-5 shrink-0 text-primary-700" />
          </Link>
        )}
      </div>

      <aside>
        <h2 className="mb-3 text-base font-bold">In this collection</h2>
        <div className="card max-h-[26rem] divide-y lg:max-h-[70vh] divide-primary-900/5 overflow-y-auto">
          {playlist.map((v, i) => (
            <Link
              key={v.id}
              to={`/dashboard/watch/${v.id}`}
              className={`flex items-center gap-3 p-3 transition ${v.id === video.id ? 'bg-primary-50' : 'hover:bg-cream'}`}
            >
              <div className="relative aspect-video w-20 shrink-0 sm:w-24 overflow-hidden rounded-lg">
                <Thumbnail src={v.thumbnail} alt={v.title} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs text-ink/45">Story {i + 1}</p>
                <p className={`truncate text-sm ${v.id === video.id ? 'font-semibold text-primary-900' : 'text-ink/80'}`}>{v.title}</p>
              </div>
              {v.completed && <Icon name="checkCircle" className="h-5 w-5 shrink-0 text-primary-600" />}
            </Link>
          ))}
        </div>
      </aside>
    </div>
  );
}
