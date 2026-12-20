import { useState } from 'react';
import { apiRequest } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export default function NgoProfilePage() {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({
    contactPersonName: user?.ngoProfile?.contactPersonName || user?.fullName || '',
    phone: user?.phone || '',
    officeAddress: user?.ngoProfile?.officeAddress || '',
    areasServed: user?.ngoProfile?.areasServed || '',
    pickupCapacity: user?.ngoProfile?.pickupCapacity || '',
  });
  const [status, setStatus] = useState({ type: '', text: '' });

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const res = await apiRequest('/api/ngo/profile', { method: 'PATCH', body: JSON.stringify(form) });
      await refreshUser();
      setStatus({ type: 'success', text: res.message });
    } catch (err) {
      setStatus({ type: 'error', text: err.message });
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="card-surface p-6 sm:p-8 space-y-5">
        <h1 className="text-2xl font-bold text-stone-900">NGO Profile: {user?.ngoProfile?.ngoName}</h1>
        {status.text && (
          <div role="alert" className={`rounded-xl p-3.5 text-sm ${status.type === 'success' ? 'bg-brand-50 text-brand-800 border border-brand-200' : 'bg-red-50 text-red-800 border border-red-200'}`}>
            {status.text}
          </div>
        )}
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label htmlFor="ngo-p-contact" className="block text-sm font-semibold text-stone-800">Contact person name</label>
            <input id="ngo-p-contact" className="input-field mt-1" value={form.contactPersonName} onChange={(e) => setForm({ ...form, contactPersonName: e.target.value })} />
          </div>
          <div>
            <label htmlFor="ngo-p-phone" className="block text-sm font-semibold text-stone-800">Mobile number</label>
            <input id="ngo-p-phone" className="input-field mt-1" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div>
            <label htmlFor="ngo-p-addr" className="block text-sm font-semibold text-stone-800">Office address</label>
            <input id="ngo-p-addr" className="input-field mt-1" value={form.officeAddress} onChange={(e) => setForm({ ...form, officeAddress: e.target.value })} />
          </div>
          <div>
            <label htmlFor="ngo-p-areas" className="block text-sm font-semibold text-stone-800">Areas served</label>
            <input id="ngo-p-areas" className="input-field mt-1" value={form.areasServed} onChange={(e) => setForm({ ...form, areasServed: e.target.value })} />
          </div>
          <div>
            <label htmlFor="ngo-p-cap" className="block text-sm font-semibold text-stone-800">Pickup capacity</label>
            <input id="ngo-p-cap" className="input-field mt-1" value={form.pickupCapacity} onChange={(e) => setForm({ ...form, pickupCapacity: e.target.value })} />
          </div>
          <button type="submit" className="btn-primary">Save Changes</button>
        </form>
      </div>
    </div>
  );
}
