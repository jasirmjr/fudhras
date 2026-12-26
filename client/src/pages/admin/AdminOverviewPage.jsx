import { adminApi } from '../../api/services';
import { useFetch } from '../../hooks/useFetch';
import PageHeader from '../../components/admin/PageHeader';
import StatCard from '../../components/admin/StatCard';
import RevenueChart from '../../components/admin/RevenueChart';
import DataTable from '../../components/admin/DataTable';
import Alert from '../../components/common/Alert';
import Button from '../../components/common/Button';
import { PageLoader } from '../../components/common/Spinner';
import { formatDate, formatINR } from '../../utils/format';

export default function AdminOverviewPage() {
  const { data, error, loading } = useFetch(() => adminApi.stats(), []);

  if (loading) return <PageLoader />;
  if (error) return <Alert>{error}</Alert>;

  const { totals, last30, byInstitute, recentUsers } = data;

  return (
    <div className="space-y-6">
      <PageHeader title="Overview" text="Your platform at a glance." />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard label="Total revenue" value={formatINR(totals.revenue)} icon="receipt" highlight />
        <StatCard label="Members" value={totals.members} icon="users" />
        <StatCard label="Stories" value={totals.videos} icon="video" />
        <StatCard label="Institutes" value={totals.institutes} icon="building" />
      </div>

      <RevenueChart data={last30} />

      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-base font-bold">Latest members</h3>
            <Button to="/admin/users" variant="ghost" size="sm">View all</Button>
          </div>
          <DataTable
            rows={recentUsers}
            empty="No members yet"
            columns={[
              {
                key: 'name',
                label: 'Member',
                render: (u) => (
                  <div>
                    <p className="font-medium text-primary-900">{u.name}</p>
                    <p className="text-xs text-ink/50">{u.email}</p>
                  </div>
                ),
              },
              { key: 'amountPaid', label: 'Paid', render: (u) => formatINR(u.amountPaid) },
              { key: 'purchasedAt', label: 'Date', render: (u) => formatDate(u.purchasedAt) },
            ]}
          />
        </div>
        <div>
          <h3 className="mb-3 text-base font-bold">Members by institute</h3>
          <DataTable
            rowKey="name"
            rows={byInstitute}
            empty="No members yet"
            columns={[
              { key: 'name', label: 'Institute', render: (r) => <span className="font-medium text-primary-900">{r.name}</span> },
              { key: 'count', label: 'Members', className: 'text-right' },
              { key: 'revenue', label: 'Revenue', className: 'text-right', render: (r) => formatINR(r.revenue) },
            ]}
          />
        </div>
      </div>
    </div>
  );
}
