import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import { apiRequest } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export default function RequestFoodPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    peopleCount: user?.recipientProfile?.defaultPeopleCount || 2,
    neededWhen: 'Today',
    neededDate: '',
    area: user?.area || '',
    latitude: '',
    longitude: '',
    foodPreference: user?.recipientProfile?.foodPreference || '',
    notes: '',
  });
  const [gpsStatus, setGpsStatus] = useState('');
  const [error, setError] = useState('');

  const captureGps = () => {
    if (!navigator.geolocation) return setGpsStatus('GPS is not supported by your browser.');
    setGpsStatus('Detecting location…');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(5);
        const lng = pos.coords.longitude.toFixed(5);
        setForm((prev) => ({ ...prev, latitude: lat, longitude: lng }));
        setGpsStatus(`GPS location captured (${lat}, ${lng})`);
      },
      () => setGpsStatus('Could not access GPS. Please enter your area manually.')
    );
  };
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.peopleCount || Number(form.peopleCount) < 1) return setError('Please enter the number of people.');
    if (!form.area.trim()) return setError('Please enter your address or area.');

    setSubmitting(true);
    try {
      const res = await apiRequest('/api/recipient/requests', { method: 'POST', body: JSON.stringify(form) });
      navigate('/recipient/requests', { state: { flash: res.message } });
    } catch (err) {
      setError(err.message || 'We could not send your request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="card-surface p-6 sm:p-8 space-y-5">
        <h1 className="text-3xl font-bold text-stone-900">Request Food Support</h1>
        <p className="text-sm text-stone-600">You do not need to explain your situation in detail. We only ask for what we need to help you.</p>

        {error && <div role="alert" className="rounded-xl bg-red-50 border border-red-200 p-3.5 text-sm text-red-800">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="req-people" className="block text-sm font-semibold text-stone-800">Number of people</label>
            <input id="req-people" type="number" min="1" className="input-field mt-1" value={form.peopleCount} onChange={(e) => setForm({ ...form, peopleCount: e.target.value })} />
            <p className="mt-1 text-xs text-stone-500">How many people need food?</p>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="req-when" className="block text-sm font-semibold text-stone-800">When do you need food?</label>
              <select id="req-when" className="input-field mt-1" value={form.neededWhen} onChange={(e) => setForm({ ...form, neededWhen: e.target.value })}>
                <option value="Today">Today</option>
                <option value="Tomorrow">Tomorrow</option>
                <option value="Other date">Other date</option>
              </select>
            </div>
            {form.neededWhen === 'Other date' && (
              <div>
                <label htmlFor="req-date" className="block text-sm font-semibold text-stone-800">Select date</label>
                <input id="req-date" type="date" className="input-field mt-1" value={form.neededDate} onChange={(e) => setForm({ ...form, neededDate: e.target.value })} />
              </div>
            )}
          </div>

          <div>
            <label htmlFor="req-area" className="block text-sm font-semibold text-stone-800">Address or pickup area</label>
            <input id="req-area" type="text" className="input-field mt-1" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} />
            <p className="mt-1 text-xs text-stone-500">Where should food be sent or collected?</p>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <button type="button" onClick={captureGps} className="btn-secondary py-2 text-xs">
                <MapPin className="h-4 w-4 text-brand-700" aria-hidden="true" />
                Use My Current GPS Location
              </button>
              {gpsStatus && <span className="text-xs font-medium text-brand-800">{gpsStatus}</span>}
            </div>
          </div>

          <div>
            <label htmlFor="req-pref" className="block text-sm font-semibold text-stone-800">Food preference (optional)</label>
            <input id="req-pref" type="text" className="input-field mt-1" value={form.foodPreference} onChange={(e) => setForm({ ...form, foodPreference: e.target.value })} />
            <p className="mt-1 text-xs text-stone-500">For example: vegetarian, no pork.</p>
          </div>

          <div>
            <label htmlFor="req-notes" className="block text-sm font-semibold text-stone-800">Notes (optional)</label>
            <textarea id="req-notes" rows={3} className="input-field mt-1" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            <p className="mt-1 text-xs text-stone-500">Tell us anything the NGO should know.</p>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={submitting} className="btn-primary">{submitting ? 'Please wait a moment…' : 'Send Request'}</button>
            <button type="button" onClick={() => navigate('/recipient/dashboard')} className="btn-secondary">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}
