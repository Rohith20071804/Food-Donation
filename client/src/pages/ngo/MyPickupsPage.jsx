import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Navigation } from 'lucide-react';
import { apiRequest } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import RouteMap from '../../components/RouteMap';

export default function MyPickupsPage() {
  const { user } = useAuth();
  const [pickups, setPickups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [flash, setFlash] = useState('');
  const [routePickupId, setRoutePickupId] = useState(null);
  const [myCoords, setMyCoords] = useState(null);

  const detectGps = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((pos) => {
      setMyCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
    });
  };

  const load = () => {
    setLoading(true);
    apiRequest('/api/ngo/pickups')
      .then((res) => setPickups(res.pickups || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id, status) => {
    const res = await apiRequest(`/api/ngo/donations/${id}/status`, {
      method: 'POST',
      body: JSON.stringify({ status }),
    });
    setFlash(res.message);
    load();
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <h1 className="text-3xl font-bold text-stone-900">My Pickups</h1>

      {flash && <div role="status" className="rounded-xl bg-brand-50 border border-brand-200 p-4 text-sm text-brand-800 font-medium">{flash}</div>}

      {loading ? (
        <p className="text-stone-600">Please wait a moment…</p>
      ) : pickups.length === 0 ? (
        <EmptyState
          title="No pickups"
          message="You have no pickups scheduled. Browse available donations to get started."
          action={<Link to="/ngo/donations" className="btn-primary">Browse Donations</Link>}
        />
      ) : (
        <div className="space-y-4">
          {pickups.map((p) => (
            <div key={p.id} className="card-surface p-5 space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-stone-500">{p.code}</span>
                  <StatusBadge status={p.status} />
                </div>
                <h2 className="mt-1 text-lg font-bold text-stone-900">{p.foodName} ({p.quantity} {p.unit})</h2>
                <p className="text-sm text-stone-600 mt-1">Pickup: {p.pickupAddress} • Contact: {p.contactPerson} ({p.contactPhone})</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {p.status === 'Accepted' && (
                  <button type="button" onClick={() => updateStatus(p.id, 'On the Way')} className="btn-primary py-2 text-xs">Mark On the Way</button>
                )}
                {['Accepted', 'On the Way'].includes(p.status) && (
                  <button type="button" onClick={() => updateStatus(p.id, 'Collected')} className="btn-primary py-2 text-xs">Mark as Collected</button>
                )}
                {p.status === 'Collected' && (
                  <button type="button" onClick={() => updateStatus(p.id, 'Delivered')} className="btn-primary py-2 text-xs">Mark as Delivered</button>
                )}
                <Link to={`/ngo/donations/${p.id}`} className="btn-secondary py-2 text-xs">View Details</Link>
                {p.latitude && p.longitude && (
                  <button
                    type="button"
                    onClick={() => {
                      detectGps();
                      setRoutePickupId(routePickupId === p.id ? null : p.id);
                    }}
                    className="btn-secondary py-2 text-xs"
                  >
                    <Navigation className="h-3.5 w-3.5 text-brand-700" aria-hidden="true" />
                    {routePickupId === p.id ? 'Hide Route' : 'Show Route Map'}
                  </button>
                )}
                <a
                  href={
                    p.latitude && p.longitude
                      ? `https://www.google.com/maps/dir/?api=1&destination=${p.latitude},${p.longitude}`
                      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.pickupAddress)}`
                  }
                  target="_blank"
                  rel="noreferrer"
                  className="btn-secondary py-2 text-xs"
                >
                  Get Directions (GPS)
                </a>
              </div>
              </div>
              {routePickupId === p.id && p.latitude && p.longitude && (
                <div className="w-full pt-3 border-t border-stone-100">
                  <RouteMap
                    userLat={myCoords?.lat ?? user?.latitude}
                    userLng={myCoords?.lng ?? user?.longitude}
                    pickupLat={p.latitude}
                    pickupLng={p.longitude}
                    userLabel={myCoords ? 'Your Live GPS' : (user?.ngoProfile?.ngoName || 'Your NGO')}
                    pickupLabel={`${p.code} Pickup`}
                    heightClass="h-64"
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
