import { useEffect, useState } from 'react';
import StarRating from '../common/StarRating';
import Button from '../common/Button';
import Alert from '../common/Alert';
import { libraryApi } from '../../api/services';

/** Only members see this (the API also enforces it). One review per member; re-saving updates it. */
export default function ReviewForm() {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [hasReview, setHasReview] = useState(false);
  const [status, setStatus] = useState({ type: '', text: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    libraryApi
      .myReview()
      .then(({ review }) => {
        if (review) {
          setRating(review.rating);
          setComment(review.comment);
          setHasReview(true);
        }
      })
      .catch(() => {});
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatus({ type: '', text: '' });
    try {
      await libraryApi.saveReview(rating, comment);
      setHasReview(true);
      setStatus({ type: 'success', text: 'JazakAllahu khairan! Your review has been saved.' });
    } catch (err) {
      setStatus({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="card space-y-4 p-5 sm:p-6">
      <div>
        <h3 className="text-lg font-bold">{hasReview ? 'Your review' : 'Write a review'}</h3>
        <p className="text-sm text-ink/55">Your review appears on the home page to help other families.</p>
      </div>
      <StarRating value={rating} onChange={setRating} size="h-7 w-7" />
      <textarea
        className="input min-h-28"
        maxLength={600}
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="How are the stories helping your child?"
        required
      />
      <Alert type={status.type}>{status.text}</Alert>
      <Button type="submit" loading={saving}>
        {hasReview ? 'Update review' : 'Post review'}
      </Button>
    </form>
  );
}
