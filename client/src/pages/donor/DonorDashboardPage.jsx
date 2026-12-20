import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { apiRequest } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/StatusBadge';
import SafetyBanner from '../../components/SafetyBanner';
import EmptyState from '../../components/EmptyState';

export default function DonorDashboardPage() {
  const { user } = useAuth();
  const location = useLocation();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest('/api/donor/dashboard')
      .then((res) => setData(res))
      .catch((err) => setError(err.message || 'We could not load your donations. Please refresh the page.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {location.state?.flash && (
        <div role="status" className="rounded-xl bg-brand-50 border border-brand-200 p-4 text-sm text-brand-800 font-medium">
          {location.state.flash}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-stone-900">Hello, {user?.fullName}</h1>
          <p className="mt-1 text-stone-600">Thank you for sharing food. Here is a quick look at your donations.</p>
        </div>
        <div className="card-surface px-5 py-3 flex items-center gap-4">
          <span className="text-sm font-semibold text-stone-700">Have extra food?</span>
          <Link to="/donor/add-donation" className="btn-primary py-2">Add a Donation</Link>
        </div>
      </div>

      {loading && <p className="text-stone-600">Please wait a moment…</p>}
      {error && <div role="alert" className="rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-800">{error}</div>}

      {data && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              ['Active Donations', data.summary.activeDonations],
              ['Completed Donations', data.summary.completedDonations],
              ['Waiting for NGO', data.summary.waitingForNgo],
              ['Total Donations Made', data.summary.totalDonations],
            ].map(([label, val], idx) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: idx * 0.05 }}
                className="card-surface p-5"
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">{label}</p>
                <p className="mt-2 text-3xl font-bold text-stone-900 font-display">{val}</p>
              </motion.div>
            ))}
          </div>

          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-stone-900">Recent Donations</h2>
              <Link to="/donor/donations" className="text-sm font-semibold text-brand-700 hover:underline">View All</Link>
            </div>

            {data.summary.totalDonations === 0 ? (
              <EmptyState
                message="You have not added any donations yet. Your first one can help someone today."
                action={<Link to="/donor/add-donation" className="btn-primary">Add Your First Donation</Link>}
              />
            ) : data.recentDonations.length === 0 ? (
              <EmptyState
                message="You have no active donations right now."
                action={<Link to="/donor/add-donation" className="btn-primary">Add a Donation</Link>}
              />
            ) : (
              <div className="card-surface overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-stone-50 border-b border-stone-200 text-stone-600">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Food item</th>
                      <th className="px-4 py-3 font-semibold">Quantity</th>
                      <th className="px-4 py-3 font-semibold">Pickup time</th>
                      <th className="px-4 py-3 font-semibold">Status</th>
                      <th className="px-4 py-3 font-semibold text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {data.recentDonations.map((d) => (
                      <tr key={d.id} className="hover:bg-stone-50/60">
                        <td className="px-4 py-3 font-medium text-stone-900">
                          <span className="text-xs text-stone-500 block">{d.code}</span>
                          {d.foodName}
                        </td>
                        <td className="px-4 py-3 text-stone-700">{d.quantity} {d.unit}</td>
                        <td className="px-4 py-3 text-stone-700">
                          {new Date(d.pickupWindowStart).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}
                        </td>
                        <td className="px-4 py-3"><StatusBadge status={d.status} /></td>
                        <td className="px-4 py-3 text-right">
                          <Link to={`/donor/donations/${d.id}`} className="btn-secondary py-1.5 px-3 text-xs">View Details</Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}

      <SafetyBanner title="Food Safety Reminder">
        Pack food in clean, covered containers. Keep hot food hot and cold food cold. Mention allergens clearly.
      </SafetyBanner>
    </div>
  );
}
