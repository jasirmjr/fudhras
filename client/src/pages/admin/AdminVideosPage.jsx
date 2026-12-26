import { useState } from 'react';
import { adminApi } from '../../api/services';
import { useFetch } from '../../hooks/useFetch';
import PageHeader from '../../components/admin/PageHeader';
import VideoForm from '../../components/admin/VideoForm';
import DataTable from '../../components/admin/DataTable';
import Badge from '../../components/admin/Badge';
import Modal from '../../components/common/Modal';
import Button from '../../components/common/Button';
import Icon from '../../components/common/Icon';
import Alert from '../../components/common/Alert';
import Thumbnail from '../../components/common/Thumbnail';
import EmptyState from '../../components/common/EmptyState';
import { PageLoader } from '../../components/common/Spinner';

export default function AdminVideosPage() {
  const [filter, setFilter] = useState('');
  const cats = useFetch(() => adminApi.categories(), []);
  const vids = useFetch(() => adminApi.videos(filter), [filter]);
  const [editing, setEditing] = useState(null);
  const [actionError, setActionError] = useState('');

  const categories = cats.data?.categories || [];
  const videos = vids.data?.videos || [];

  const remove = async (v) => {
    if (!window.confirm(`Delete story "${v.title}" and its video files?`)) return;
    setActionError('');
    try {
      await adminApi.deleteVideo(v.id);
      vids.reload();
    } catch (err) {
      setActionError(err.message);
    }
  };

  if (cats.loading) return <PageLoader />;

  return (
    <div>
      <PageHeader
        title="Stories"
        text="Upload each story (portrait recommended). The first minute becomes its free preview automatically."
        actions={
          categories.length > 0 && (
            <Button onClick={() => setEditing({})}>
              <Icon name="plus" className="h-4 w-4" /> Upload story
            </Button>
          )
        }
      />
      <Alert className="mb-4">{cats.error || vids.error || actionError}</Alert>

      {!categories.length ? (
        <EmptyState icon="folder" title="Create a category first" text="Stories live inside categories." action={<Button to="/admin/categories">Go to categories</Button>} />
      ) : (
        <>
          <div className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
            {[{ id: '', name: 'All' }, ...categories].map((c) => (
              <button
                key={c.id || 'all'}
                onClick={() => setFilter(c.id)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition ${
                  filter === c.id ? 'bg-primary-900 text-white' : 'bg-white text-ink/65 hover:bg-primary-50'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>

          {vids.loading ? (
            <PageLoader />
          ) : (
            <DataTable
              rows={videos}
              empty="No stories in this category yet"
              columns={[
                {
                  key: 'title',
                  label: 'Story',
                  render: (v) => (
                    <div className="flex min-w-[12rem] items-center gap-3">
                      <div className="aspect-video w-16 sm:w-20 shrink-0 overflow-hidden rounded-lg">
                        <Thumbnail src={v.thumbnail} alt="" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-medium text-primary-900">{v.title}</p>
                        <p className="text-xs text-ink/50">{v.category?.name}{v.duration ? ` · ${v.duration}` : ''}</p>
                      </div>
                    </div>
                  ),
                },
                {
                  key: 'formats',
                  label: 'Formats',
                  render: (v) => (
                    <div className="flex gap-1">
                      <Badge tone={v.landscapeVideo ? 'green' : 'gray'}>16:9</Badge>
                      <Badge tone={v.portraitVideo ? 'green' : 'gray'}>9:16</Badge>
                      <Badge tone={v.previewVideo ? 'gold' : 'gray'}>{v.previewVideo ? '1-min preview' : 'No preview'}</Badge>
                    </div>
                  ),
                },
                { key: 'order', label: 'Order' },
                { key: 'status', label: 'Status', render: (v) => (v.isPublished ? <Badge tone="green">Published</Badge> : <Badge>Draft</Badge>) },
                {
                  key: 'actions',
                  label: '',
                  className: 'text-right',
                  render: (v) => (
                    <div className="flex justify-end gap-1">
                      <Button size="sm" variant="outline" onClick={() => setEditing(v)}>
                        <Icon name="edit" className="h-3.5 w-3.5" /> Edit
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => remove(v)} className="text-red-600 hover:bg-red-50">
                        <Icon name="trash" className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  ),
                },
              ]}
            />
          )}
        </>
      )}

      <Modal open={editing !== null} onClose={() => setEditing(null)} title={editing?.id ? 'Edit story' : 'Upload story'} size="max-w-3xl">
        {editing !== null && (
          <VideoForm
            video={editing.id ? editing : null}
            categories={categories}
            defaultCategory={filter}
            onCancel={() => setEditing(null)}
            onSaved={() => {
              setEditing(null);
              vids.reload();
            }}
          />
        )}
      </Modal>
    </div>
  );
}
