import { useState } from 'react';
import { authApi } from '../../api/services';
import { useAuth } from '../../context/AuthContext';
import ReviewForm from '../../components/reviews/ReviewForm';
import Button from '../../components/common/Button';
import Alert from '../../components/common/Alert';
import Icon from '../../components/common/Icon';
import { formatDate } from '../../utils/format';

function PasswordForm() {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [status, setStatus] = useState({ type: '', text: '' });
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setStatus({ type: '', text: '' });
    try {
      await authApi.changePassword(current, next);
      setCurrent('');
      setNext('');
      setStatus({ type: 'success', text: 'Password updated.' });
    } catch (err) {
      setStatus({ type: 'error', text: err.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="card space-y-4 p-5 sm:p-6">
      <h3 className="text-lg font-bold">Change password</h3>
      <div>
        <label className="label">Current password</label>
        <input className="input" type="password" value={current} onChange={(e) => setCurrent(e.target.value)} required />
      </div>
      <div>
        <label className="label">New password</label>
        <input className="input" type="password" minLength={6} value={next} onChange={(e) => setNext(e.target.value)} required />
      </div>
      <Alert type={status.type}>{status.text}</Alert>
      <Button type="submit" variant="outline" loading={busy}>Update password</Button>
    </form>
  );
}

export default function AccountPage() {
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-2xl font-bold">My account</h1>

      <div className="card flex flex-col gap-4 p-5 sm:flex-row sm:p-6 sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="font-semibold text-primary-900">{user.name}</p>
          <p className="text-sm break-all text-ink/55">{user.email}</p>
        </div>
        <span className="inline-flex items-center gap-2 self-start rounded-full bg-gold-50 px-4 py-2 text-sm sm:self-auto font-medium text-gold-600">
          <Icon name="infinity" className="h-4 w-4" />
          {user.role === 'admin' ? 'Admin' : `Lifetime member since ${formatDate(user.purchasedAt)}`}
        </span>
      </div>

      {user.role !== 'admin' && <ReviewForm />}
      <PasswordForm />
    </div>
  );
}
