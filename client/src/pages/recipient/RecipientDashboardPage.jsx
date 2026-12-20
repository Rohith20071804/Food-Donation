import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { apiRequest } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/StatusBadge';
import SafetyBanner from '../../components/SafetyBanner';
import EmptyState from '../../components/EmptyState';

export default function RecipientDashboardPage() {
  const { user } = useAuth();
  const location = useLocation();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest('/api/recipient/dashboard')
      .then((res) => setData(res))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {location.state?.flash && (
        <div role="status" className="rounded-xl bg-brand-50 border border-brand-200 p-4 text-sm text-brand-800 font-medium">{location.state.flash}</div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-stone-900">Hello, {user?.fullName}</h1>
          <p className="mt-1 text-stone-600">We are here to help you find food support.</p>
        </div>
        <div className="card-surface px-5 py-3 flex items-center gap-4">
          <span className="text-sm font-semibold text-stone-700">Need food today?</span>
          <Link to="/recipient/request" className="btn-primary py-2">Request Food Support</Link>
        </div>
      </div>

      {loading ? (
        <p className="text-stone-600">Please wait a moment…</p>
      ) : (
        <>
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-stone-900">My Requests</h2>
              <Link to="/recipient/requests" className="text-sm font-semibold text-brand-700 hover:underline">View All</Link>
            </div>

            {!data?.requests?.length ? (
              <EmptyState
                message="You have not made a request. If you need food, we are here to help."
                action={<Link to="/recipient/request" className="btn-primary">Request Food Support</Link>}
              />
            ) : (
              <div className="card-surface overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-stone-50 border-b border-stone-200 text-stone-600">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Date</th>
                      <th className="px-4 py-3 font-semibold">People to be fed</th>
                      <th className="px-4 py-3 font-semibold">NGO</th>
                      <th className="px-4 py-3 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {data.requests.map((r) => (
                      <tr key={r.id}>
                        <td className="px-4 py-3 text-stone-700">
                          <span className="text-xs text-stone-500 block">{r.code}</span>
                          {new Date(r.neededDate).toLocaleDateString('en-IN')}
                        </td>
                        <td className="px-4 py-3 text-stone-700">{r.peopleNotes || r.peopleCount}</td>
                        <td className="px-4 py-3 text-stone-700">{r.ngoName ? `${r.ngoName} (${r.ngoPhone})` : '—'}</td>
                        <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-stone-900">Nearby Help</h2>
              <Link to="/recipient/nearby-help" className="text-sm font-semibold text-brand-700 hover:underline">See All</Link>
            </div>
            {!data?.nearbyNgos?.length ? (
              <EmptyState message="We could not find an NGO in your area right now. We will keep looking and update you." />
            ) : (
              <div className="grid sm:grid-cols-3 gap-4">
                {data.nearbyNgos.slice(0, 3).map((n) => (
                  <div key={n.id} className="card-surface p-5">
                    <h3 className="font-bold text-stone-900">{n.ngoName}</h3>
                    <p className="text-xs text-stone-600 mt-1">Areas served: {n.areasServed}</p>
                    <p className="text-xs font-semibold text-brand-700 mt-2">Phone: {n.phone}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}

      <SafetyBanner title="Food Safety Reminder for Recipients">
        Check the food before eating. If it smells, looks or tastes strange, do not eat it. Eat cooked food as soon as possible. Tell us if you are allergic to any food.
      </SafetyBanner>
    </div>
  );
}
