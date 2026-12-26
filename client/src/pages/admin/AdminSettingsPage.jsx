import { useEffect, useState } from 'react';
import { adminApi } from '../../api/services';
import PageHeader from '../../components/admin/PageHeader';
import Button from '../../components/common/Button';
import Alert from '../../components/common/Alert';
import { PageLoader } from '../../components/common/Spinner';

export default function AdminSettingsPage() {
  const [form, setForm] = useState(null);
  const [status, setStatus] = useState({ type: '', text: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminApi
      .settings()
      .then(({ settings }) =>
        setForm({
          siteName: settings.siteName,
          tagline: settings.tagline,
          price: settings.price,
          supportWhatsapp: settings.supportWhatsapp,
        })
      )
      .catch((err) => setStatus({ type: 'error', text: err.message }));
  }, []);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatus({ type: '', text: '' });
    try {
      await adminApi.saveSettings({ ...form, price: Number(form.price) });
      setStatus({ type: 'success', text: 'Settings saved.' });
    } catch (err) {
      setStatus({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  if (!form) return status.text ? <Alert>{status.text}</Alert> : <PageLoader />;

  return (
    <div className="max-w-2xl">
      <PageHeader title="Settings" text="Site name, default price and support contact." />
      <form onSubmit={submit} className="card space-y-5 p-5 sm:p-6">
        <div>
          <label className="label">Site name</label>
          <input className="input" value={form.siteName} onChange={set('siteName')} required />
        </div>
        <div>
          <label className="label">Tagline</label>
          <input className="input" value={form.tagline} onChange={set('tagline')} />
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="label">Default lifetime price (₹)</label>
            <input className="input" type="number" min="1" value={form.price} onChange={set('price')} required />
            <p className="mt-1 text-xs text-ink/45">Institutes can have their own price.</p>
          </div>
          <div>
            <label className="label">Support WhatsApp number</label>
            <input className="input" value={form.supportWhatsapp} onChange={set('supportWhatsapp')} placeholder="919876543210" />
            <p className="mt-1 text-xs text-ink/45">With country code, digits only.</p>
          </div>
        </div>
        <Alert type={status.type}>{status.text}</Alert>
        <Button type="submit" loading={saving}>Save settings</Button>
      </form>
    </div>
  );
}
