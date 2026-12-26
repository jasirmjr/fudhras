import { adminApi } from '../../api/services';
import { useFetch } from '../../hooks/useFetch';
import PageHeader from '../../components/admin/PageHeader';
import Toggle from '../../components/admin/Toggle';
import StarRating from '../../components/common/StarRating';
import Button from '../../components/common/Button';
import Icon from '../../components/common/Icon';
import Alert from '../../components/common/Alert';
import EmptyState from '../../components/common/EmptyState';
import { PageLoader } from '../../components/common/Spinner';
import { formatDate } from '../../utils/format';

export default function AdminReviewsPage() {
  const { data, error, loading, reload, setData } = useFetch(() => adminApi.reviews(), []);
  const reviews = data?.reviews || [];

  const setVisible = async (r, isVisible) => {
    setData((d) => ({ ...d, reviews: d.reviews.map((x) => (x.id === r.id ? { ...x, isVisible } : x)) }));
    try {
      await adminApi.setReviewVisible(r.id, isVisible);
    } catch {
      reload();
    }
  };

  const remove = async (r) => {
    if (!window.confirm('Delete this review?')) return;
    await adminApi.deleteReview(r.id);
    reload();
  };

  return (
    <div>
      <PageHeader title="Reviews" text="Only members can post reviews. Hidden reviews don't appear on the landing page." />
      <Alert className="mb-4">{error}</Alert>
      {loading ? (
        <PageLoader />
      ) : reviews.length ? (
        <div className="grid gap-4 md:grid-cols-2">
          {reviews.map((r) => (
            <div key={r.id} className={`card p-4 sm:p-5 ${r.isVisible ? '' : 'opacity-60'}`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold text-primary-900">{r.name}</p>
                  <p className="text-xs break-all text-ink/45">{r.email} · {formatDate(r.createdAt)}</p>
                </div>
                <StarRating value={r.rating} />
              </div>
              <p className="mt-3 text-sm text-ink/75">{r.comment}</p>
              <div className="mt-4 flex items-center justify-between border-t border-primary-900/5 pt-3">
                <Toggle checked={r.isVisible} onChange={(v) => setVisible(r, v)} label={r.isVisible ? 'Visible' : 'Hidden'} />
                <Button size="sm" variant="ghost" onClick={() => remove(r)} className="text-red-600 hover:bg-red-50">
                  <Icon name="trash" className="h-3.5 w-3.5" /> Delete
                </Button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState icon="chat" title="No reviews yet" text="Members can post a review from their account page." />
      )}
    </div>
  );
}
