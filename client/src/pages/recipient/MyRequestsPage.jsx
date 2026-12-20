import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { apiRequest } from '../../api/client';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';

export default function MyRequestsPage() {
  const location = useLocation();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest('/api/recipient/requests')
      .then((res) => setRequests(res.requests || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold text-stone-900">My Requests</h1>
        <Link to="/recipient/request" className="btn-primary">Request Food Support</Link>
      </div>

      {location.state?.flash && (
        <div role="status" className="rounded-xl bg-brand-50 border border-brand-200 p-4 text-sm text-brand-800 font-medium">{location.state.flash}</div>
      )}

      {loading ? (
        <p className="text-stone-600">Please wait a moment…</p>
      ) : requests.length === 0 ? (
        <EmptyState
          message="You have not made a request. If you need food, we are here to help."
          action={<Link to="/recipient/request" className="btn-primary">Request Food Support</Link>}
        />
      ) : (
        <div className="space-y-4">
          {requests.map((r) => (
            <div key={r.id} className="card-surface p-5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-stone-500">{r.code} • {r.area}</span>
                <StatusBadge status={r.status} />
              </div>
              <p className="text-sm text-stone-700">
                <strong>People:</strong> {r.peopleNotes || r.peopleCount} • <strong>Needed:</strong> {new Date(r.neededDate).toLocaleDateString('en-IN')}
              </p>
              {r.foodPreference && <p className="text-sm text-stone-600">Preference: {r.foodPreference}</p>}
              {r.ngoName && (
                <div className="rounded-xl bg-brand-50 border border-brand-200 p-3 text-sm text-brand-900">
                  Good news! {r.ngoName} will help you. They may call you on {r.ngoPhone}.
                </div>
              )}
              {r.status === 'Could Not Be Matched' && (
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-sm text-amber-900">
                  We could not match your request yet. We are still trying. Please check back soon.
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
