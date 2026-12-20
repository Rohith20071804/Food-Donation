import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Navigation } from 'lucide-react';
import { apiRequest } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import EmptyState from '../../components/EmptyState';
import SafetyBanner from '../../components/SafetyBanner';
import RouteMap from '../../components/RouteMap';

const CATEGORIES = ['All', 'Cooked Meals', 'Raw Vegetables or Fruits', 'Packaged Food', 'Bakery Items', 'Dairy', 'Grains and Pulses', 'Other'];

export default function AvailableDonationsPage() {
  const { user } = useAuth();
  const [approved, setApproved] = useState(true);
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });

  const [filters, setFilters] = useState({ foodCategory: 'All', area: '', pickupTime: 'all', vegetarianOnly: false, maxDistanceKm: '' });
  const [coords, setCoords] = useState(null);
  const [gpsStatus, setGpsStatus] = useState('');
  const [selectedRouteDonation, setSelectedRouteDonation] = useState(null);

  const loadDonations = (overrideCoords = coords) => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filters.foodCategory !== 'All') params.set('foodCategory', filters.foodCategory);
    if (filters.area.trim()) params.set('area', filters.area.trim());
    if (filters.pickupTime !== 'all') params.set('pickupTime', filters.pickupTime);
    if (filters.vegetarianOnly) params.set('vegetarianOnly', 'true');
    if (filters.maxDistanceKm) params.set('maxDistanceKm', filters.maxDistanceKm);
    if (overrideCoords) {
      params.set('lat', String(overrideCoords.lat));
      params.set('lng', String(overrideCoords.lng));
    }

    apiRequest(`/api/ngo/donations/available?${params.toString()}`)
      .then((res) => {
        setApproved(res.approved);
        setDonations(res.donations || []);
      })
      .catch((err) => setMessage({ type: 'error', text: err.message }))
      .finally(() => setLoading(false));
  };

  const handleUseMyGps = () => {
    if (!navigator.geolocation) {
      return setGpsStatus('GPS is not supported by your browser.');
    }
    setGpsStatus('Detecting live GPS location…');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const next = {
          lat: Number(pos.coords.latitude.toFixed(5)),
          lng: Number(pos.coords.longitude.toFixed(5)),
        };
        setCoords(next);
        setGpsStatus(`Live GPS: ${next.lat}, ${next.lng}`);
        loadDonations(next);
      },
      () => {
        setGpsStatus('Could not access GPS. Please allow location permission in your browser.');
      }
    );
  };

  useEffect(() => {
    loadDonations();
  }, [filters.foodCategory, filters.pickupTime, filters.vegetarianOnly, filters.maxDistanceKm]);

  const handleAccept = async (id) => {
    setMessage({ type: '', text: '' });
    try {
      const res = await apiRequest(`/api/ngo/donations/${id}/accept`, { method: 'POST' });
      setMessage({ type: 'success', text: res.message });
      loadDonations();
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <h1 className="text-3xl font-bold text-stone-900">Available Donations</h1>

      {message.text && (
        <div role="alert" className={`rounded-xl p-4 text-sm font-medium ${message.type === 'success' ? 'bg-brand-50 text-brand-800 border border-brand-200' : 'bg-red-50 text-red-800 border border-red-200'}`}>
          {message.text}
        </div>
      )}

      {!loading && !approved ? (
        <EmptyState
          title="Not verified"
          message="Donations will appear here once your NGO is approved."
          action={<Link to="/ngo/verification" className="btn-primary">View Verification</Link>}
        />
      ) : (
        <>
          <div className="card-surface p-4 grid sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
            <div>
              <label htmlFor="flt-cat" className="block text-xs font-semibold text-stone-600">Food type</label>
              <select id="flt-cat" className="input-field mt-1" value={filters.foodCategory} onChange={(e) => setFilters({ ...filters, foodCategory: e.target.value })}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="flt-area" className="block text-xs font-semibold text-stone-600">Area</label>
              <div className="flex gap-2 mt-1">
                <input id="flt-area" type="text" placeholder="e.g. Koramangala" className="input-field" value={filters.area} onChange={(e) => setFilters({ ...filters, area: e.target.value })} />
                <button type="button" onClick={() => loadDonations()} className="btn-secondary px-3">Filter</button>
              </div>
            </div>
            <div>
              <label htmlFor="flt-dist" className="block text-xs font-semibold text-stone-600">Distance (GPS)</label>
              <select id="flt-dist" className="input-field mt-1" value={filters.maxDistanceKm} onChange={(e) => setFilters({ ...filters, maxDistanceKm: e.target.value })}>
                <option value="">All distances</option>
                <option value="5">Within 5 km</option>
                <option value="10">Within 10 km</option>
                <option value="25">Within 25 km</option>
              </select>
            </div>
            <div>
              <label htmlFor="flt-time" className="block text-xs font-semibold text-stone-600">Pickup time</label>
              <select id="flt-time" className="input-field mt-1" value={filters.pickupTime} onChange={(e) => setFilters({ ...filters, pickupTime: e.target.value })}>
                <option value="all">All upcoming</option>
                <option value="today">Today</option>
              </select>
            </div>
            <div className="flex flex-col gap-2 pb-1">
              <button type="button" onClick={handleUseMyGps} className="btn-secondary py-2 px-3 text-xs">
                <MapPin className="h-3.5 w-3.5 text-brand-700" aria-hidden="true" />
                {coords ? 'Refresh Live GPS' : 'Use My GPS'}
              </button>
              <label className="flex items-center gap-2 text-xs font-semibold text-stone-800 cursor-pointer">
                <input type="checkbox" checked={filters.vegetarianOnly} onChange={(e) => setFilters({ ...filters, vegetarianOnly: e.target.checked })} className="h-4 w-4 rounded border-stone-300 text-brand-600" />
                Vegetarian only
              </label>
            </div>
          </div>

          {gpsStatus && (
            <div className="card-surface p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="font-semibold text-brand-800 flex items-center gap-1.5">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                  {gpsStatus}
                </span>
                {coords && (
                  <a
                    href={`https://www.google.com/maps?q=${coords.lat},${coords.lng}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-semibold text-brand-700 underline"
                  >
                    Open Live Location in Maps
                  </a>
                )}
              </div>
              {coords && (
                <iframe
                  title="Your Live GPS Location"
                  className="w-full h-48 rounded-xl border border-stone-200"
                  src={`https://www.openstreetmap.org/export/embed.html?bbox=${coords.lng - 0.02}%2C${coords.lat - 0.02}%2C${coords.lng + 0.02}%2C${coords.lat + 0.02}&layer=mapnik&marker=${coords.lat}%2C${coords.lng}`}
                />
              )}
            </div>
          )}

          {selectedRouteDonation && selectedRouteDonation.latitude && selectedRouteDonation.longitude && (
            <div className="card-surface p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-bold text-stone-900">
                    Pickup Route: {selectedRouteDonation.code} ({selectedRouteDonation.foodName})
                  </h2>
                  <p className="text-xs text-stone-600">
                    Showing route from {coords ? 'your live GPS' : 'your NGO office'} to {selectedRouteDonation.pickupArea} {selectedRouteDonation.pickupPin}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedRouteDonation(null)}
                  className="btn-secondary py-1.5 px-3 text-xs"
                >
                  Close Map
                </button>
              </div>
              <RouteMap
                userLat={coords?.lat ?? user?.latitude}
                userLng={coords?.lng ?? user?.longitude}
                pickupLat={selectedRouteDonation.latitude}
                pickupLng={selectedRouteDonation.longitude}
                userLabel={coords ? 'Your Live GPS' : (user?.ngoProfile?.ngoName || 'Your NGO')}
                pickupLabel={`${selectedRouteDonation.code} Pickup`}
                heightClass="h-80"
              />
            </div>
          )}

          {loading ? (
            <p className="text-stone-600">Please wait a moment…</p>
          ) : donations.length === 0 ? (
            <EmptyState
              title="No donations nearby"
              message="No donations are available right now. Please check again soon. We will notify you when new food is listed."
            />
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {donations.map((d) => (
                <div key={d.id} className="card-surface p-5 flex flex-col justify-between gap-4">
                  <div>
                    <span className="text-xs font-bold text-stone-500">{d.code} • {d.foodCategory}</span>
                    <h2 className="mt-1 text-lg font-bold text-stone-900">{d.foodName}</h2>
                    <p className="text-sm text-stone-700 mt-1">{d.quantity} {d.unit} • {d.foodType}</p>
                    <p className="text-xs text-stone-600 mt-2">
                      Area: {d.pickupArea} {d.pickupPin}
                      {d.distanceKm !== null && d.distanceKm !== undefined && (
                        <span className="ml-2 inline-block rounded-full bg-brand-50 px-2 py-0.5 font-semibold text-brand-800">
                          {d.distanceKm} km away
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-stone-600 mt-1">
                      Pickup: {new Date(d.pickupWindowStart).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}
                    </p>
                    <p className="text-xs text-warm-700 font-semibold mt-1">
                      Safe until: {new Date(d.safeToEatUntil).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Link to={`/ngo/donations/${d.id}`} className="btn-secondary py-2 px-3 text-xs">View Details</Link>
                    {d.latitude && d.longitude && (
                      <button
                        type="button"
                        onClick={() => setSelectedRouteDonation(d)}
                        className="btn-secondary py-2 px-3 text-xs"
                      >
                        <Navigation className="h-3.5 w-3.5 text-brand-700" aria-hidden="true" />
                        Show Route
                      </button>
                    )}
                    <button type="button" onClick={() => handleAccept(d.id)} className="btn-primary flex-1 py-2 text-xs">Accept Donation</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      <SafetyBanner title="Food Safety Reminder for NGOs">
        Check food condition at pickup. Do not accept food that smells, looks or feels unsafe. Use clean containers or vehicles. Distribute food before the safe-to-eat-by time.
      </SafetyBanner>
    </div>
  );
}
