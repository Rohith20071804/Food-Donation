import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { apiRequest } from '../../api/client';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';

export default function AdminOverviewPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest('/api/admin/overview')
      .then((res) => setData(res))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-stone-900">Admin Dashboard</h1>
          <p className="mt-1 text-stone-600">Review accounts, manage donations and keep FoodBridge safe.</p>
        </div>
        {data?.hasDemoData && (
          <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-2 text-xs font-semibold text-amber-900">
            DEMO / SAMPLE DATA ACTIVE — <Link to="/admin/settings" className="underline">Manage in Settings</Link>
          </div>
        )}
      </div>

      {loading ? (
        <p className="text-stone-600">Please wait a moment…</p>
      ) : data && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              ['NGOs Waiting for Review', data.summary.ngosWaitingForReview],
              ['Total Donors', data.summary.totalDonors],
              ['Total NGOs', data.summary.totalNgos],
              ['Total Recipients', data.summary.totalRecipients],
              ['Active Donations', data.summary.activeDonations],
              ['Reported Issues', data.summary.reportedIssues],
            ].map(([label, val], idx) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: idx * 0.04 }}
                className="card-surface p-4"
              >
                <p className="text-xs font-semibold text-stone-500">{label}</p>
                <p className="mt-2 text-2xl font-bold text-stone-900 font-display">{val}</p>
              </motion.div>
            ))}
          </div>

          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-stone-900">Pending NGO Reviews</h2>
              <Link to="/admin/ngo-verification" className="text-sm font-semibold text-brand-700 hover:underline">View All</Link>
            </div>
            {data.pendingNgos.length === 0 ? (
              <EmptyState message="All NGO applications have been reviewed. Great work!" />
            ) : (
              <div className="card-surface overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-stone-50 border-b border-stone-200 text-stone-600">
                    <tr>
                      <th className="px-4 py-3 font-semibold">NGO name</th>
                      <th className="px-4 py-3 font-semibold">Date submitted</th>
                      <th className="px-4 py-3 font-semibold">Registration number</th>
                      <th className="px-4 py-3 font-semibold">Status</th>
                      <th className="px-4 py-3 font-semibold text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {data.pendingNgos.map((n) => (
                      <tr key={n.id}>
                        <td className="px-4 py-3 font-medium text-stone-900">{n.ngoName}</td>
                        <td className="px-4 py-3 text-stone-600">{new Date(n.user.createdAt).toLocaleDateString('en-IN')}</td>
                        <td className="px-4 py-3 text-stone-600">{n.registrationNumber}</td>
                        <td className="px-4 py-3"><StatusBadge status={n.verificationStatus} /></td>
                        <td className="px-4 py-3 text-right">
                          <Link to={`/admin/ngo-verification/${n.id}`} className="btn-primary py-1.5 px-3 text-xs">Review</Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <div className="grid lg:grid-cols-2 gap-6">
            <section className="space-y-3">
              <h2 className="text-xl font-bold text-stone-900">Recent Donations</h2>
              <div className="card-surface overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-stone-50 border-b border-stone-200 text-stone-600">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Donor</th>
                      <th className="px-4 py-3 font-semibold">Food item</th>
                      <th className="px-4 py-3 font-semibold">Status</th>
                      <th className="px-4 py-3 font-semibold text-right">View</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {data.recentDonations.map((d) => (
                      <tr key={d.id}>
                        <td className="px-4 py-3 text-stone-700">{d.donor.fullName}</td>
                        <td className="px-4 py-3 font-medium text-stone-900">{d.foodName}</td>
                        <td className="px-4 py-3"><StatusBadge status={d.status} /></td>
                        <td className="px-4 py-3 text-right">
                          <Link to={`/admin/donations/${d.id}`} className="btn-secondary py-1 px-2.5 text-xs">View</Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold text-stone-900">Reported Issues</h2>
              {data.openReports.length === 0 ? (
                <EmptyState message="There are no open reports." />
              ) : (
                <div className="card-surface overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-stone-50 border-b border-stone-200 text-stone-600">
                      <tr>
                        <th className="px-4 py-3 font-semibold">Report ID</th>
                        <th className="px-4 py-3 font-semibold">Type</th>
                        <th className="px-4 py-3 font-semibold">Status</th>
                        <th className="px-4 py-3 font-semibold text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {data.openReports.map((r) => (
                        <tr key={r.id}>
                          <td className="px-4 py-3 font-semibold text-stone-900">{r.code}</td>
                          <td className="px-4 py-3 text-stone-700">{r.type}</td>
                          <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
                          <td className="px-4 py-3 text-right">
                            <Link to="/admin/reports" className="btn-secondary py-1 px-2.5 text-xs">Open Case</Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}
