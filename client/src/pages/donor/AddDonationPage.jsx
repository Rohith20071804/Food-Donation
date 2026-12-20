import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, ShieldCheck } from 'lucide-react';
import { apiRequest } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import FoodCameraScanner from '../../components/FoodCameraScanner';

const CATEGORIES = ['Cooked Meals', 'Raw Vegetables or Fruits', 'Packaged Food', 'Bakery Items', 'Dairy', 'Grains and Pulses', 'Other'];
const FOOD_TYPES = ['Vegetarian', 'Non-vegetarian', 'Contains egg'];
const UNITS = ['Meals', 'Kg', 'Litres', 'Packets', 'Pieces'];
const STORAGE = ['Room temperature', 'Refrigerated', 'Frozen', 'Hot'];
const ALLERGENS = ['Nuts', 'Milk', 'Egg', 'Gluten', 'Soy', 'Fish', 'Other'];

export default function AddDonationPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [checklistAccepted, setChecklistAccepted] = useState(false);
  const [checklistConfirmed, setChecklistConfirmed] = useState(false);
  const [checklistError, setChecklistError] = useState('');

  const [form, setForm] = useState({
    foodName: '',
    foodCategory: 'Cooked Meals',
    foodType: 'Vegetarian',
    quantity: '',
    unit: 'Meals',
    preparedAt: '',
    safeToEatUntil: '',
    storageCondition: 'Room temperature',
    allergens: [],
    pickupAddress: user?.address || '',
    pickupArea: user?.area || '',
    latitude: '',
    longitude: '',
    pickupWindowStart: '',
    pickupWindowEnd: '',
    contactPerson: user?.fullName || '',
    contactPhone: user?.phone || '',
    packaging: '',
    specialInstructions: '',
  });
  const [photo, setPhoto] = useState(null);
  const [gpsStatus, setGpsStatus] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const captureGps = () => {
    if (!navigator.geolocation) {
      return setGpsStatus('GPS is not supported by your browser.');
    }
    setGpsStatus('Detecting location…');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(5);
        const lng = pos.coords.longitude.toFixed(5);
        setForm((prev) => ({ ...prev, latitude: lat, longitude: lng }));
        setGpsStatus(`GPS location captured (${lat}, ${lng})`);
      },
      () => setGpsStatus('Could not access GPS. Please allow location permission or enter address manually.')
    );
  };

  const toggleAllergen = (item) => {
    setForm((prev) => ({
      ...prev,
      allergens: prev.allergens.includes(item)
        ? prev.allergens.filter((a) => a !== item)
        : [...prev.allergens, item],
    }));
  };

  const handleContinueChecklist = () => {
    if (!checklistAccepted) {
      setChecklistError('Please confirm the food safety checklist to continue.');
      return;
    }
    setChecklistError('');
    setChecklistConfirmed(true);
  };

  const submitDonation = async (isDraft) => {
    setError('');
    if (!form.foodName.trim()) return setError('Please enter the name of the food.');
    if (!form.quantity.trim()) return setError('Please enter the quantity.');
    if (!form.safeToEatUntil) return setError('Please tell us until when the food is safe to eat.');
    if (!form.pickupAddress.trim()) return setError('Please add a pickup address.');

    if (form.pickupWindowEnd && new Date(form.pickupWindowEnd) > new Date(form.safeToEatUntil)) {
      return setError("The pickup time must be before the food's safe-to-eat time.");
    }
    if (form.pickupWindowStart && new Date(form.pickupWindowStart) >= new Date(form.safeToEatUntil)) {
      return setError("The pickup time must be before the food's safe-to-eat time.");
    }

    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => {
      if (k === 'allergens') fd.append(k, v.join(', '));
      else fd.append(k, v);
    });
    fd.append('safetyChecklistConfirmed', 'true');
    fd.append('isDraft', String(isDraft));
    if (photo) fd.append('photo', photo);

    setSubmitting(true);
    try {
      const res = await apiRequest('/api/donor/donations', { method: 'POST', body: fd });
      navigate('/donor/donations', { state: { flash: res.message } });
    } catch (err) {
      setError(err.message || 'We could not submit your donation. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-stone-900">Add a Food Donation</h1>
        <p className="mt-2 text-stone-600">
          Tell us about the food you want to share. The more clearly you describe it, the faster an NGO can collect it.
        </p>
      </div>

      {!checklistConfirmed ? (
        <div className="card-surface p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center">
              <ShieldCheck className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="text-xl font-bold text-stone-900">Food Safety Checklist</h2>
          </div>
          <p className="text-sm font-medium text-stone-700">Please confirm before you continue:</p>
          <ul className="list-disc list-inside space-y-2 text-sm text-stone-700">
            <li>The food is fresh, clean and safe to eat.</li>
            <li>It was prepared or stored hygienically.</li>
            <li>It has not been partly eaten or served on someone&apos;s plate.</li>
            <li>It is packed in clean, covered containers.</li>
            <li>I have listed all major allergens.</li>
          </ul>

          {checklistError && <div role="alert" className="rounded-xl bg-red-50 border border-red-200 p-3.5 text-sm text-red-800">{checklistError}</div>}

          <label className="flex items-center gap-2.5 text-sm font-semibold text-stone-800 cursor-pointer pt-2">
            <input type="checkbox" checked={checklistAccepted} onChange={(e) => setChecklistAccepted(e.target.checked)} className="h-4 w-4 rounded border-stone-300 text-brand-600" />
            I confirm that all of the above are true.
          </label>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={handleContinueChecklist} className="btn-primary">Continue to Donation Form</button>
            <button type="button" onClick={() => navigate('/donor/dashboard')} className="btn-secondary">Cancel</button>
          </div>
        </div>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); submitDonation(false); }} className="card-surface p-6 sm:p-8 space-y-5" noValidate>
          <FoodCameraScanner
            onApplyScan={(scan, file) => {
              setForm((prev) => ({
                ...prev,
                foodName: scan.foodName ? scan.foodName : prev.foodName,
                foodCategory: scan.foodCategory || prev.foodCategory,
                foodType: scan.foodType || prev.foodType,
                storageCondition: scan.storageCondition || prev.storageCondition,
                allergens: Array.isArray(scan.allergens) ? scan.allergens : prev.allergens,
                preparedAt: scan.preparedAt || prev.preparedAt,
                pickupWindowStart: scan.pickupWindowStart || prev.pickupWindowStart,
                pickupWindowEnd: scan.pickupWindowEnd || prev.pickupWindowEnd,
                safeToEatUntil: scan.safeToEatUntil || prev.safeToEatUntil,
              }));
              if (file) setPhoto(file);
            }}
          />
          {error && <div role="alert" className="rounded-xl bg-red-50 border border-red-200 p-3.5 text-sm text-red-800">{error}</div>}

          <div>
            <label htmlFor="food-name" className="block text-sm font-semibold text-stone-800">Food name</label>
            <input id="food-name" type="text" className="input-field mt-1" value={form.foodName} onChange={(e) => setForm({ ...form, foodName: e.target.value })} />
            <p className="mt-1 text-xs text-stone-500">For example: vegetable biryani, bread, rice, fruits.</p>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="food-cat" className="block text-sm font-semibold text-stone-800">Food category</label>
              <select id="food-cat" className="input-field mt-1" value={form.foodCategory} onChange={(e) => setForm({ ...form, foodCategory: e.target.value })}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="food-type" className="block text-sm font-semibold text-stone-800">Food type</label>
              <select id="food-type" className="input-field mt-1" value={form.foodType} onChange={(e) => setForm({ ...form, foodType: e.target.value })}>
                {FOOD_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="food-qty" className="block text-sm font-semibold text-stone-800">Quantity</label>
              <input id="food-qty" type="text" className="input-field mt-1" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
              <p className="mt-1 text-xs text-stone-500">Enter the amount, for example 20 meals or 5 kg.</p>
            </div>
            <div>
              <label htmlFor="food-unit" className="block text-sm font-semibold text-stone-800">Unit</label>
              <select id="food-unit" className="input-field mt-1" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })}>
                {UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="food-storage" className="block text-sm font-semibold text-stone-800">Storage condition</label>
              <select id="food-storage" className="input-field mt-1" value={form.storageCondition} onChange={(e) => setForm({ ...form, storageCondition: e.target.value })}>
                {STORAGE.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="food-prepared" className="block text-sm font-semibold text-stone-800">Prepared on (date and time)</label>
              <input id="food-prepared" type="datetime-local" className="input-field mt-1" value={form.preparedAt} onChange={(e) => setForm({ ...form, preparedAt: e.target.value })} />
              <p className="mt-1 text-xs text-stone-500">When was the food cooked or packed?</p>
            </div>
            <div>
              <label htmlFor="food-safe" className="block text-sm font-semibold text-stone-800">Safe to eat until</label>
              <input id="food-safe" type="datetime-local" className="input-field mt-1" value={form.safeToEatUntil} onChange={(e) => setForm({ ...form, safeToEatUntil: e.target.value })} />
              <p className="mt-1 text-xs text-stone-500">Be honest and careful. NGOs depend on this time.</p>
            </div>
          </div>

          <div>
            <span className="block text-sm font-semibold text-stone-800">Allergens (optional)</span>
            <div className="mt-2 flex flex-wrap gap-2">
              {ALLERGENS.map((item) => {
                const active = form.allergens.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleAllergen(item)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                      active ? 'bg-brand-600 text-white border-brand-600' : 'bg-white text-stone-700 border-stone-300 hover:bg-stone-50'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label htmlFor="food-photo" className="block text-sm font-semibold text-stone-800">Photo (optional)</label>
            <input id="food-photo" type="file" accept=".jpg,.jpeg,.png,.pdf" className="mt-1 block w-full text-sm text-stone-700 file:mr-3 file:rounded-xl file:border-0 file:bg-brand-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-brand-800" onChange={(e) => setPhoto(e.target.files?.[0] || null)} />
            <p className="mt-1 text-xs text-stone-500">Add a clear photo of the food. Do not include faces.</p>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="pickup-address" className="block text-sm font-semibold text-stone-800">Pickup address</label>
              <input id="pickup-address" type="text" className="input-field mt-1" value={form.pickupAddress} onChange={(e) => setForm({ ...form, pickupAddress: e.target.value })} />
              <p className="mt-1 text-xs text-stone-500">Enter the full address where food can be collected.</p>
            </div>
            <div>
              <label htmlFor="pickup-area" className="block text-sm font-semibold text-stone-800">Area / Locality</label>
              <input id="pickup-area" type="text" className="input-field mt-1" value={form.pickupArea} onChange={(e) => setForm({ ...form, pickupArea: e.target.value })} />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={captureGps} className="btn-secondary py-2 text-xs">
              <MapPin className="h-4 w-4 text-brand-700" aria-hidden="true" />
              Use My Current GPS Location
            </button>
            {gpsStatus && <span className="text-xs font-medium text-brand-800">{gpsStatus}</span>}
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="win-start" className="block text-sm font-semibold text-stone-800">Pickup window start</label>
              <input id="win-start" type="datetime-local" className="input-field mt-1" value={form.pickupWindowStart} onChange={(e) => setForm({ ...form, pickupWindowStart: e.target.value })} />
              <p className="mt-1 text-xs text-stone-500">Choose a time when someone will be present.</p>
            </div>
            <div>
              <label htmlFor="win-end" className="block text-sm font-semibold text-stone-800">Pickup window end</label>
              <input id="win-end" type="datetime-local" className="input-field mt-1" value={form.pickupWindowEnd} onChange={(e) => setForm({ ...form, pickupWindowEnd: e.target.value })} />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="contact-person" className="block text-sm font-semibold text-stone-800">Contact person</label>
              <input id="contact-person" type="text" className="input-field mt-1" value={form.contactPerson} onChange={(e) => setForm({ ...form, contactPerson: e.target.value })} />
              <p className="mt-1 text-xs text-stone-500">The person the NGO should call on arrival.</p>
            </div>
            <div>
              <label htmlFor="contact-phone" className="block text-sm font-semibold text-stone-800">Contact phone</label>
              <input id="contact-phone" type="tel" className="input-field mt-1" value={form.contactPhone} onChange={(e) => setForm({ ...form, contactPhone: e.target.value })} />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="packaging" className="block text-sm font-semibold text-stone-800">Packaging</label>
              <input id="packaging" type="text" className="input-field mt-1" value={form.packaging} onChange={(e) => setForm({ ...form, packaging: e.target.value })} />
              <p className="mt-1 text-xs text-stone-500">Describe how food is packed. For example: sealed boxes, foil trays.</p>
            </div>
            <div>
              <label htmlFor="special-inst" className="block text-sm font-semibold text-stone-800">Special instructions (optional)</label>
              <input id="special-inst" type="text" className="input-field mt-1" value={form.specialInstructions} onChange={(e) => setForm({ ...form, specialInstructions: e.target.value })} />
              <p className="mt-1 text-xs text-stone-500">For example: use the back gate, ring the bell.</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button type="submit" disabled={submitting} className="btn-primary">{submitting ? 'Please wait a moment…' : 'Submit Donation'}</button>
            <button type="button" disabled={submitting} onClick={() => submitDonation(true)} className="btn-secondary">Save as Draft</button>
            <button type="button" onClick={() => navigate('/donor/dashboard')} className="btn-secondary">Cancel</button>
          </div>
        </form>
      )}
    </div>
  );
}
