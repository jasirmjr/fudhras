import { adminApi } from '../../api/services';
import { useFetch } from '../../hooks/useFetch';
import PageHeader from '../../components/admin/PageHeader';
import DataTable from '../../components/admin/DataTable';
import Badge from '../../components/admin/Badge';
import Button from '../../components/common/Button';
import Icon from '../../components/common/Icon';
import Alert from '../../components/common/Alert';
import { PageLoader } from '../../components/common/Spinner';
import { downloadCSV, formatDateTime, formatINR } from '../../utils/format';

const STATUS_TONE = { paid: 'green', created: 'gold', failed: 'red' };
const STATUS_LABEL = { paid: 'Paid', created: 'Not completed', failed: 'Failed' };

export default function AdminOrdersPage() {
  const { data, error, loading } = useFetch(() => adminApi.orders(), []);
  const orders = data?.orders || [];

  const exportCSV = () =>
    downloadCSV(
      `payments-${new Date().toISOString().slice(0, 10)}.csv`,
      orders.map((o) => ({
        Date: formatDateTime(o.createdAt),
        Name: o.name,
        Email: o.email,
        Phone: o.phone,
        Institute: o.institute || '',
        Amount: o.amount,
        Status: STATUS_LABEL[o.status],
        'Razorpay order': o.razorpayOrderId,
        'Razorpay payment': o.razorpayPaymentId,
      }))
    );

  return (
    <div>
      <PageHeader
        title="Payments"
        text="Every checkout attempt. Not completed means the visitor opened Razorpay but didn't pay."
        actions={
          <Button variant="outline" onClick={exportCSV} disabled={!orders.length}>
            <Icon name="download" className="h-4 w-4" /> Export CSV
          </Button>
        }
      />
      <Alert className="mb-4">{error}</Alert>
      {loading ? (
        <PageLoader />
      ) : (
        <DataTable
          rows={orders}
          empty="No payments yet"
          columns={[
            { key: 'createdAt', label: 'Date', className: 'whitespace-nowrap', render: (o) => formatDateTime(o.createdAt) },
            {
              key: 'name',
              label: 'Customer',
              render: (o) => (
                <div>
                  <p className="font-medium text-primary-900">{o.name}</p>
                  <p className="text-xs text-ink/50">{o.email} · {o.phone}</p>
                </div>
              ),
            },
            { key: 'institute', label: 'Institute', render: (o) => o.institute || <span className="text-ink/40">—</span> },
            { key: 'amount', label: 'Amount', render: (o) => <span className="font-semibold">{formatINR(o.amount)}</span> },
            { key: 'status', label: 'Status', render: (o) => <Badge tone={STATUS_TONE[o.status]}>{STATUS_LABEL[o.status]}</Badge> },
            { key: 'razorpayPaymentId', label: 'Payment ID', render: (o) => <span className="text-xs text-ink/50">{o.razorpayPaymentId || o.razorpayOrderId}</span> },
          ]}
        />
      )}
    </div>
  );
}
