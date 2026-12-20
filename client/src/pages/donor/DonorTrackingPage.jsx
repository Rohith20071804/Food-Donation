import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../../api/client';
import StatusBadge from '../../components/StatusBadge';
import TrackingTimeline from '../../components/TrackingTimeline';
import EmptyState from '../../components/EmptyState';

export default function DonorTrackingPage() {
  const [donations, setDonations] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest('/api/donor/donations')
      .then((res) => {
        const list = (res.donations || []).filter((d) => !d.isDraft);
        setDonations(list);
        if (list.length > 0) setSelected(list[0]);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <h1 className="text-3xl font-bold text-stone-900">Track Your Donation</h1>

      {loading ? (
        <p className="text-stone-600">Please wait a moment…</p>
      ) : donations.length === 0 ? (
        <EmptyState
          message="Your tracking history will appear here after your first donation."
          action={<Link to="/donor/add-donation" className="btn-primary">Add Your First Donation</Link>}
        />
      ) : (
        <div className="grid md:grid-cols-12 gap-6">
          <div className="md:col-span-5 space-y-3">
            {donations.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setSelected(d)}
                className={`w-full text-left card-surface p-4 transition ${
                  selected?.id === d.id ? 'ring-2 ring-brand-600 bg-brand-50/40' : 'hover:bg-stone-50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-stone-500">{d.code}</span>
                  <StatusBadge status={d.status} />
                </div>
                <p className="mt-1 font-semibold text-stone-900 text-sm">{d.foodName}</p>
              </button>
            ))}
          </div>

          <div className="md:col-span-7">
            {selected && (
              <div className="card-surface p-6 space-y-5">
                <div className="flex items-center justify-between gap-2 border-b border-stone-200 pb-3">
                  <div>
                    <p className="text-xs font-bold text-stone-500">{selected.code}</p>
                    <h2 className="text-xl font-bold text-stone-900">{selected.foodName}</h2>
                  </div>
                  <StatusBadge status={selected.status} />
                </div>
                <TrackingTimeline donation={selected} />
                <div className="flex gap-3">
                  <Link to={`/donor/donations/${selected.id}`} className="btn-secondary">View Details</Link>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
