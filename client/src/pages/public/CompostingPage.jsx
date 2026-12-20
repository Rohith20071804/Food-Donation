import { useEffect, useState } from 'react';
import { CheckCircle2, Leaf, MapPin, Recycle, Sprout, XCircle } from 'lucide-react';
import { apiRequest } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export default function CompostingPage() {
  const { user } = useAuth();
  const [hubs, setHubs] = useState([]);
  const [requests, setRequests] = useState([]);
  const [expiredSuggestions, setExpiredSuggestions] = useState([]);
  const [stats, setStats] = useState({ totalBatches: 0, totalKgDiverted: 0 });
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    foodDescription: '',
    weightKg: '',
    area: user?.area || '',
    method: 'Drop-off at Composting Hub',
    contactName: user?.fullName || '',
    contactPhone: user?.phone || '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadComposting = async () => {
    try {
      const data = await apiRequest('/api/composting');
      setHubs(data.hubs || []);
      setRequests(data.requests || []);
      setExpiredSuggestions(data.expiredSuggestions || []);
      setStats(data.stats || { totalBatches: 0, totalKgDiverted: 0 });
    } catch {
      // Ignore load error
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComposting();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);
    try {
      const res = await apiRequest('/api/composting', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      setSuccess(res.message);
      setForm((prev) => ({ ...prev, foodDescription: '', weightKg: '' }));
      await loadComposting();
    } catch (err) {
      setError(err.message || 'Could not submit composting request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Header + Stats */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-brand-100 px-3.5 py-1.5 text-xs font-semibold text-brand-800 mb-3">
            <Sprout className="h-3.5 w-3.5" aria-hidden="true" />
            Zero-Landfill Food Recovery
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-stone-900">
            Food Composting &amp; Soil Recovery
          </h1>
          <p className="mt-2 text-stone-600">
            When surplus food is spoiled, expired, or inedible, divert it to a local composting or bio-gas partner instead of sending it to a landfill.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 shrink-0">
          <div className="card-surface px-5 py-4">
            <div className="text-2xl font-bold text-brand-600">{stats.totalBatches}</div>
            <div className="text-xs text-stone-500 mt-0.5">Compost Batches</div>
          </div>
          <div className="card-surface px-5 py-4">
            <div className="text-2xl font-bold text-warm-600">{stats.totalKgDiverted} kg</div>
            <div className="text-xs text-stone-500 mt-0.5">Diverted to Soil</div>
          </div>
        </div>
      </div>

      {/* What can vs cannot be composted */}
      <div className="grid md:grid-cols-2 gap-5">
        <div className="card-surface p-6 space-y-3">
          <div className="flex items-center gap-2 text-brand-700 font-bold">
            <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            <span>Accepted for Composting</span>
          </div>
          <ul className="space-y-2 text-sm text-stone-700 list-disc list-inside">
            <li>Fruit &amp; vegetable peels, spoiled produce, and wilted greens</li>
            <li>Stale bread, rice, grains, pasta, and bakery leftovers</li>
            <li>Coffee grounds, tea leaves, and crushed eggshells</li>
            <li>Expired cooked meals (sorted free of plastic packaging)</li>
          </ul>
        </div>

        <div className="card-surface p-6 space-y-3">
          <div className="flex items-center gap-2 text-red-700 font-bold">
            <XCircle className="h-5 w-5" aria-hidden="true" />
            <span>Please Keep Out of Compost Bins</span>
          </div>
          <ul className="space-y-2 text-sm text-stone-700 list-disc list-inside">
            <li>Plastic wrap, foil, foam containers, and rubber bands</li>
            <li>Large amounts of cooking oil or synthetic chemicals</li>
            <li>Glass, metal utensils, or non-biodegradable packaging</li>
          </ul>
        </div>
      </div>

      {/* Form + Nearby Hubs */}
      <div className="grid lg:grid-cols-12 gap-8 items-start">
        <form onSubmit={handleSubmit} className="lg:col-span-6 card-surface p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-brand-600 text-white flex items-center justify-center">
              <Recycle className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="text-xl font-bold text-stone-900">Log Food for Composting</h2>
          </div>

          {error && <div role="alert" className="rounded-xl bg-red-50 border border-red-200 p-3 text-sm text-red-800">{error}</div>}
          {success && <div role="status" className="rounded-xl bg-brand-50 border border-brand-200 p-3 text-sm text-brand-800">{success}</div>}

          {expiredSuggestions.length > 0 && (
            <div className="rounded-xl bg-warm-50 border border-warm-500/30 p-3 space-y-1.5">
              <div className="text-xs font-semibold text-warm-800">
                Quick-fill from expired FoodBridge listings:
              </div>
              <div className="flex flex-wrap gap-1.5">
                {expiredSuggestions.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        foodDescription: `${d.foodName} (from expired ${d.code})`,
                        area: d.pickupArea || prev.area,
                      }))
                    }
                    className="text-[11px] px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 border border-stone-300 text-stone-800 cursor-pointer"
                  >
                    {d.code}: {d.foodName}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <label htmlFor="compost-desc" className="block text-sm font-semibold text-stone-800">
              What food waste or spoiled items are you composting?
            </label>
            <input
              id="compost-desc"
              type="text"
              className="input-field mt-1"
              placeholder="e.g., Spoiled vegetables, stale bread, kitchen scraps"
              value={form.foodDescription}
              onChange={(e) => setForm({ ...form, foodDescription: e.target.value })}
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="compost-weight" className="block text-sm font-semibold text-stone-800">
                Estimated weight (kg)
              </label>
              <input
                id="compost-weight"
                type="number"
                min="0.5"
                step="0.5"
                className="input-field mt-1"
                placeholder="e.g., 5"
                value={form.weightKg}
                onChange={(e) => setForm({ ...form, weightKg: e.target.value })}
              />
            </div>

            <div>
              <label htmlFor="compost-area" className="block text-sm font-semibold text-stone-800">
                Area / Neighbourhood
              </label>
              <input
                id="compost-area"
                type="text"
                className="input-field mt-1"
                placeholder="e.g., Indiranagar"
                value={form.area}
                onChange={(e) => setForm({ ...form, area: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label htmlFor="compost-method" className="block text-sm font-semibold text-stone-800">
              Collection Method
            </label>
            <select
              id="compost-method"
              className="input-field mt-1"
              value={form.method}
              onChange={(e) => setForm({ ...form, method: e.target.value })}
            >
              <option value="Drop-off at Composting Hub">Drop-off at Composting Hub</option>
              <option value="Schedule Compost Pickup">Schedule Compost Pickup</option>
            </select>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="compost-name" className="block text-sm font-semibold text-stone-800">
                Contact Name
              </label>
              <input
                id="compost-name"
                type="text"
                className="input-field mt-1"
                value={form.contactName}
                onChange={(e) => setForm({ ...form, contactName: e.target.value })}
              />
            </div>
            <div>
              <label htmlFor="compost-phone" className="block text-sm font-semibold text-stone-800">
                Phone Number
              </label>
              <input
                id="compost-phone"
                type="tel"
                className="input-field mt-1"
                value={form.contactPhone}
                onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
              />
            </div>
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting ? 'Submitting…' : 'Submit Composting Batch'}
          </button>
        </form>

        <div className="lg:col-span-6 space-y-5">
          <h2 className="text-xl font-bold text-stone-900">Partner Composting &amp; Bio-Gas Hubs</h2>
          <div className="space-y-4">
            {hubs.map((hub) => (
              <div key={hub.id} className="card-surface p-5 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 font-bold text-stone-900">
                    <Leaf className="h-4 w-4 text-brand-600 shrink-0" aria-hidden="true" />
                    <span>{hub.name}</span>
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-brand-100 text-brand-800">
                    {hub.area}
                  </span>
                </div>
                <p className="text-xs text-stone-600 flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-warm-600" aria-hidden="true" />
                  <span>Hours: {hub.hours}</span>
                </p>
                <p className="text-xs text-stone-700">
                  <span className="font-semibold">Accepts:</span> {hub.accepts}
                </p>
                <p className="text-xs text-brand-700">
                  <span className="font-semibold">Output:</span> {hub.output}
                </p>
              </div>
            ))}
          </div>

          {!loading && requests.length > 0 && (
            <div className="card-surface p-5 space-y-3">
              <h3 className="text-base font-bold text-stone-900">Recent Composting Batches</h3>
              <div className="space-y-2">
                {requests.slice(0, 5).map((r) => (
                  <div
                    key={r.id}
                    className="flex items-center justify-between gap-3 rounded-xl bg-stone-50 border border-stone-200 px-3.5 py-2.5 text-xs"
                  >
                    <div className="min-w-0">
                      <span className="font-bold text-stone-900">{r.batchCode}</span>{' '}
                      <span className="text-stone-700 truncate">— {r.foodDescription}</span>
                      <div className="text-stone-500 mt-0.5">
                        {r.area} · {r.weightKg} kg · {r.method}
                      </div>
                    </div>
                    <span className="shrink-0 font-semibold px-2.5 py-1 rounded-full bg-brand-100 text-brand-800">
                      {r.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
