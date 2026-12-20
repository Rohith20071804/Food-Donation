import { useState } from 'react';
import { apiRequest } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export default function RecipientProfilePage() {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    phone: user?.phone || '',
    area: user?.area || '',
    defaultPeopleCount: user?.recipientProfile?.defaultPeopleCount || 1,
    foodPreference: user?.recipientProfile?.foodPreference || '',
    specialNeeds: user?.recipientProfile?.specialNeeds || '',
  });
  const [status, setStatus] = useState({ type: '', text: '' });

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const res = await apiRequest('/api/recipient/profile', { method: 'PATCH', body: JSON.stringify(form) });
      await refreshUser();
      setStatus({ type: 'success', text: res.message });
    } catch (err) {
      setStatus({ type: 'error', text: err.message });
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="card-surface p-6 sm:p-8 space-y-5">
        <h1 className="text-2xl font-bold text-stone-900">Recipient Profile</h1>
        {status.text && (
          <div role="alert" className={`rounded-xl p-3.5 text-sm ${status.type === 'success' ? 'bg-brand-50 text-brand-800 border border-brand-200' : 'bg-red-50 text-red-800 border border-red-200'}`}>
            {status.text}
          </div>
        )}
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label htmlFor="rp-name" className="block text-sm font-semibold text-stone-800">Full name</label>
            <input id="rp-name" className="input-field mt-1" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
          </div>
          <div>
            <label htmlFor="rp-phone" className="block text-sm font-semibold text-stone-800">Mobile number</label>
            <input id="rp-phone" className="input-field mt-1" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div>
            <label htmlFor="rp-area" className="block text-sm font-semibold text-stone-800">Address or area</label>
            <input id="rp-area" className="input-field mt-1" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} />
          </div>
          <div>
            <label htmlFor="rp-pref" className="block text-sm font-semibold text-stone-800">Food preference</label>
            <input id="rp-pref" className="input-field mt-1" value={form.foodPreference} onChange={(e) => setForm({ ...form, foodPreference: e.target.value })} />
          </div>
          <div>
            <label htmlFor="rp-needs" className="block text-sm font-semibold text-stone-800">Special needs</label>
            <input id="rp-needs" className="input-field mt-1" value={form.specialNeeds} onChange={(e) => setForm({ ...form, specialNeeds: e.target.value })} />
          </div>
          <button type="submit" className="btn-primary">Save Changes</button>
        </form>
      </div>
    </div>
  );
}
