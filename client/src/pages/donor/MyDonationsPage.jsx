import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { apiRequest } from '../../api/client';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';

export default function MyDonationsPage() {
  const location = useLocation();
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/api/donor/donations')
      .then((res) => setDonations(res.donations || []))
      .catch((err) => setError(err.message || 'We could not load your donations. Please refresh the page.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold text-stone-900">My Donations</h1>
        <Link to="/donor/add-donation" className="btn-primary">Add a Donation</Link>
      </div>

      {location.state?.flash && (
        <div role="status" className="rounded-xl bg-brand-50 border border-brand-200 p-4 text-sm text-brand-800 font-medium">{location.state.flash}</div>
      )}

      {loading && <p className="text-stone-600">Please wait a moment…</p>}
      {error && <div role="alert" className="rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-800">{error}</div>}

      {!loading && !error && donations.length === 0 && (
        <EmptyState
          message="You have not added any donations yet. Your first one can help someone today."
          action={<Link to="/donor/add-donation" className="btn-primary">Add Your First Donation</Link>}
        />
      )}

      {donations.length > 0 && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {donations.map((d) => (
            <div key={d.id} className="card-surface p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-stone-500">{d.code}</span>
                  <StatusBadge status={d.isDraft ? 'Draft' : d.status} />
                </div>
                <h2 className="mt-2 text-lg font-bold text-stone-900">{d.foodName}</h2>
                <p className="text-sm text-stone-600 mt-1">{d.quantity} {d.unit} • {d.foodType}</p>
                <p className="text-xs text-stone-500 mt-2">
                  Safe until: {new Date(d.safeToEatUntil).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                </p>
                {d.ngoName && <p className="text-xs text-brand-700 font-semibold mt-1">NGO: {d.ngoName}</p>}
              </div>
              <div className="flex gap-2">
                <Link to={`/donor/donations/${d.id}`} className="btn-secondary flex-1 py-2 text-xs">View Details</Link>
                {!d.isDraft && <Link to={`/track/${d.code}`} className="btn-primary py-2 px-3 text-xs">Track</Link>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
