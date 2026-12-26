import { useMemo, useState } from 'react';
import { adminApi } from '../../api/services';
import { useFetch } from '../../hooks/useFetch';
import PageHeader from '../../components/admin/PageHeader';
import Button from '../../components/common/Button';
import Icon from '../../components/common/Icon';
import Alert from '../../components/common/Alert';
import EmptyState from '../../components/common/EmptyState';
import { PageLoader } from '../../components/common/Spinner';
import { formatDateTime } from '../../utils/format';

export default function AdminCommentsPage() {
  const { data, error, loading, setData } = useFetch(() => adminApi.comments(), []);
  const [search, setSearch] = useState('');
  const [actionError, setActionError] = useState('');

  const comments = useMemo(() => {
    const q = search.trim().toLowerCase();
    const all = data?.comments || [];
    return q ? all.filter((c) => `${c.name} ${c.text} ${c.video?.title || ''}`.toLowerCase().includes(q)) : all;
  }, [data, search]);

  const remove = async (c) => {
    if (!window.confirm(`Delete this comment by ${c.name}?`)) return;
    setActionError('');
    try {
      await adminApi.deleteComment(c.id);
      setData((d) => ({ ...d, comments: d.comments.filter((x) => x.id !== c.id) }));
    } catch (err) {
      setActionError(err.message);
    }
  };

  return (
    <div>
      <PageHeader title="Comments" text="Everyone can comment on stories. Delete anything inappropriate here." />
      <div className="relative mb-4">
        <Icon name="search" className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink/40" />
        <input className="input pl-10" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, comment or story" />
      </div>
      <Alert className="mb-4">{error || actionError}</Alert>
      {loading ? (
        <PageLoader />
      ) : comments.length ? (
        <div className="card divide-y divide-primary-900/5">
          {comments.map((c) => (
            <div key={c.id} className="flex items-start justify-between gap-3 p-4">
              <div className="min-w-0">
                <p className="text-xs text-ink/50">
                  <span className="font-semibold text-primary-900">{c.name}</span>
                  {c.isMember && <span className="ml-1.5 rounded bg-gold-50 px-1 py-px text-[10px] font-medium text-gold-600">Member</span>}
                  <span className="ml-1.5">{formatDateTime(c.createdAt)}</span>
                </p>
                <p className="mt-1 text-sm break-words whitespace-pre-line text-ink/85">{c.text}</p>
                {c.video && <p className="mt-1 truncate text-xs text-ink/45">on “{c.video.title}”</p>}
              </div>
              <Button size="sm" variant="ghost" onClick={() => remove(c)} className="shrink-0 text-red-600 hover:bg-red-50" title="Delete comment">
                <Icon name="trash" className="h-3.5 w-3.5" />
              </Button>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState icon="chat" title={search ? 'No matching comments' : 'No comments yet'} text="Comments people leave on stories appear here." />
      )}
    </div>
  );
}
