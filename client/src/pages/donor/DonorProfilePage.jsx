import { useState } from 'react';
import { apiRequest } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export default function DonorProfilePage() {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    phone: user?.phone || '',
    address: user?.address || '',
    area: user?.area || '',
    donorType: user?.donorProfile?.donorType || 'Individual',
    organizationName: user?.donorProfile?.organizationName || '',
  });
  const [status, setStatus] = useState({ type: '', text: '' });

  const handleSave = async (e) => {
    e.preventDefault();
    setStatus({ type: '', text: '' });
    try {
      const res = await apiRequest('/api/donor/profile', {
        method: 'PATCH',
        body: JSON.stringify(form),
      });
      await refreshUser();
      setStatus({ type: 'success', text: res.message });
    } catch (err) {
      setStatus({ type: 'error', text: err.message });
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="card-surface p-6 sm:p-8 space-y-5">
        <h1 className="text-2xl font-bold text-stone-900">Donor Profile</h1>
        {status.text && (
          <div role="alert" className={`rounded-xl p-3.5 text-sm ${status.type === 'success' ? 'bg-brand-50 text-brand-800 border border-brand-200' : 'bg-red-50 text-red-800 border border-red-200'}`}>
            {status.text}
          </div>
        )}
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label htmlFor="prof-name" className="block text-sm font-semibold text-stone-800">Full name</label>
            <input id="prof-name" className="input-field mt-1" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
          </div>
          <div>
            <label htmlFor="prof-phone" className="block text-sm font-semibold text-stone-800">Mobile number</label>
            <input id="prof-phone" className="input-field mt-1" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div>
            <label htmlFor="prof-org" className="block text-sm font-semibold text-stone-800">Organization name</label>
            <input id="prof-org" className="input-field mt-1" value={form.organizationName} onChange={(e) => setForm({ ...form, organizationName: e.target.value })} />
          </div>
          <div>
            <label htmlFor="prof-addr" className="block text-sm font-semibold text-stone-800">Address</label>
            <input id="prof-addr" className="input-field mt-1" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          </div>
          <div>
            <label htmlFor="prof-area" className="block text-sm font-semibold text-stone-800">City / Area</label>
            <input id="prof-area" className="input-field mt-1" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} />
          </div>
          <button type="submit" className="btn-primary">Save Changes</button>
        </form>
      </div>
    </div>
  );
}
