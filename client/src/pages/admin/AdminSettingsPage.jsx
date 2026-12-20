import { useEffect, useState } from 'react';
import { apiRequest } from '../../api/client';
import ConfirmModal from '../../components/ConfirmModal';

export default function AdminSettingsPage() {
  const [config, setConfig] = useState(null);
  const [msg, setMsg] = useState('');
  const [wipeOpen, setWipeOpen] = useState(false);

  useEffect(() => {
    apiRequest('/api/admin/config').then((res) => setConfig(res.config));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    const res = await apiRequest('/api/admin/config', { method: 'PATCH', body: JSON.stringify(config) });
    setConfig(res.config);
    setMsg(res.message);
  };

  const handleWipeDemo = async () => {
    setWipeOpen(false);
    const res = await apiRequest('/api/admin/demo/wipe', { method: 'POST' });
    setMsg(res.message);
  };

  if (!config) return <div className="max-w-4xl mx-auto px-4 py-12 text-stone-600">Please wait a moment…</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-stone-900">Settings &amp; Placeholders</h1>
          <p className="text-sm text-stone-600 mt-1">All [placeholder] values live in <code>/config/siteConfig.json</code>.</p>
        </div>
        <button type="button" onClick={() => setWipeOpen(true)} className="btn-danger">Wipe Demo Data</button>
      </div>

      {msg && <div role="status" className="rounded-xl bg-brand-50 border border-brand-200 p-4 text-sm text-brand-800 font-medium">{msg}</div>}

      <form onSubmit={handleSave} className="card-surface p-6 space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          {Object.entries(config).map(([key, val]) => (
            <div key={key}>
              <label htmlFor={`cfg-${key}`} className="block text-xs font-semibold text-stone-700">{key}</label>
              <input id={`cfg-${key}`} type="text" className="input-field mt-1" value={val} onChange={(e) => setConfig({ ...config, [key]: e.target.value })} />
            </div>
          ))}
        </div>
        <button type="submit" className="btn-primary">Save Settings</button>
      </form>

      <ConfirmModal
        open={wipeOpen}
        title="Wipe Demo Data"
        message="This will remove all seeded DEMO donors, NGOs, donations and recipient requests. Your admin account and real data will be kept."
        confirmLabel="Wipe Demo Data"
        danger
        onConfirm={handleWipeDemo}
        onCancel={() => setWipeOpen(false)}
      />
    </div>
  );
}
