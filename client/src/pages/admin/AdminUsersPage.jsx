import { useEffect, useState } from 'react';
import { adminApi } from '../../api/services';
import { useFetch } from '../../hooks/useFetch';
import PageHeader from '../../components/admin/PageHeader';
import DataTable from '../../components/admin/DataTable';
import Badge from '../../components/admin/Badge';
import Toggle from '../../components/admin/Toggle';
import Modal from '../../components/common/Modal';
import Button from '../../components/common/Button';
import Icon from '../../components/common/Icon';
import Alert from '../../components/common/Alert';
import { PageLoader } from '../../components/common/Spinner';
import { downloadCSV, formatDate, formatDateTime, formatINR } from '../../utils/format';

function ResetPassword({ user, onDone }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await adminApi.updateUser(user.id, { password });
      onDone();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <form onSubmit={submit} className="space-y-4">
      <p className="text-sm text-ink/60">Set a new password for <strong>{user.email}</strong>, then send it to them on WhatsApp.</p>
      <input className="input" minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="New password" required />
      <Alert>{error}</Alert>
      <Button type="submit" loading={busy} className="w-full">Reset password</Button>
    </form>
  );
}

export default function AdminUsersPage() {
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [institute, setInstitute] = useState('');
  const [resetting, setResetting] = useState(null);
  const institutes = useFetch(() => adminApi.institutes(), []);
  const { data, error, loading, reload, setData } = useFetch(() => adminApi.users({ search: query, institute }), [query, institute]);

  // Debounce the search box.
  useEffect(() => {
    const t = setTimeout(() => setQuery(search.trim()), 350);
    return () => clearTimeout(t);
  }, [search]);

  const users = data?.users || [];

  const toggleActive = async (u, isActive) => {
    setData((d) => ({ ...d, users: d.users.map((x) => (x.id === u.id ? { ...x, isActive } : x)) }));
    try {
      await adminApi.updateUser(u.id, { isActive });
    } catch {
      reload();
    }
  };

  const exportCSV = () =>
    downloadCSV(
      `members-${new Date().toISOString().slice(0, 10)}.csv`,
      users.map((u) => ({
        Name: u.name,
        Email: u.email,
        Phone: u.phone,
        Institute: u.institute?.name || '',
        'Amount paid': u.amountPaid,
        'Payment ID': u.paymentId,
        'Purchased on': formatDate(u.purchasedAt),
        'Last login': formatDateTime(u.lastLoginAt),
        'Stories watched': u.watchedCount,
        Active: u.isActive ? 'Yes' : 'No',
      }))
    );

  return (
    <div>
      <PageHeader
        title="Members"
        text={`${users.length} member${users.length === 1 ? '' : 's'}${query || institute ? ' (filtered)' : ''}`}
        actions={
          <Button variant="outline" onClick={exportCSV} disabled={!users.length}>
            <Icon name="download" className="h-4 w-4" /> Export CSV
          </Button>
        }
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Icon name="search" className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink/40" />
          <input className="input pl-10" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, email or phone" />
        </div>
        <select className="input sm:w-60" value={institute} onChange={(e) => setInstitute(e.target.value)}>
          <option value="">All institutes</option>
          <option value="none">Direct (no institute)</option>
          {(institutes.data?.institutes || []).map((i) => (
            <option key={i.id} value={i.id}>{i.name}</option>
          ))}
        </select>
      </div>

      <Alert className="mb-4">{error}</Alert>
      {loading ? (
        <PageLoader />
      ) : (
        <DataTable
          rows={users}
          empty="No members found"
          columns={[
            {
              key: 'name',
              label: 'Member',
              render: (u) => (
                <div>
                  <p className="font-medium text-primary-900">{u.name}</p>
                  <p className="text-xs text-ink/50">{u.email}</p>
                  {u.phone && <p className="text-xs text-ink/40">{u.phone}</p>}
                </div>
              ),
            },
            { key: 'institute', label: 'Institute', render: (u) => (u.institute ? <Badge tone="gold">{u.institute.name}</Badge> : <span className="text-xs text-ink/40">Direct</span>) },
            {
              key: 'amountPaid',
              label: 'Payment',
              render: (u) => (
                <div>
                  <p className="font-medium">{formatINR(u.amountPaid)}</p>
                  <p className="text-xs text-ink/40">{u.paymentId}</p>
                </div>
              ),
            },
            { key: 'purchasedAt', label: 'Joined', className: 'whitespace-nowrap', render: (u) => formatDate(u.purchasedAt) },
            { key: 'lastLoginAt', label: 'Last login', className: 'whitespace-nowrap', render: (u) => formatDate(u.lastLoginAt) },
            { key: 'watchedCount', label: 'Watched' },
            { key: 'isActive', label: 'Active', render: (u) => <Toggle checked={u.isActive} onChange={(v) => toggleActive(u, v)} /> },
            {
              key: 'actions',
              label: '',
              render: (u) => (
                <Button size="sm" variant="ghost" onClick={() => setResetting(u)}>Reset password</Button>
              ),
            },
          ]}
        />
      )}

      <Modal open={Boolean(resetting)} onClose={() => setResetting(null)} title="Reset password" size="max-w-md">
        {resetting && <ResetPassword user={resetting} onDone={() => setResetting(null)} />}
      </Modal>
    </div>
  );
}
