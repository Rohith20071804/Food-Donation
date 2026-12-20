import { useEffect, useState } from 'react';
import { apiRequest } from '../../api/client';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';

export default function AdminReportsPage() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    apiRequest('/api/admin/reports')
      .then((res) => setReports(res.reports || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const resolve = async (id, status) => {
    await apiRequest(`/api/admin/reports/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    load();
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <h1 className="text-3xl font-bold text-stone-900">Reported Issues</h1>

      {loading ? (
        <p className="text-stone-600">Please wait a moment…</p>
      ) : reports.length === 0 ? (
        <EmptyState message="There are no open reports." />
      ) : (
        <div className="space-y-4">
          {reports.map((r) => (
            <div key={r.id} className="card-surface p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-stone-500">{r.code}</span>
                  <StatusBadge status={r.status} />
                </div>
                <p className="mt-1 font-bold text-stone-900">{r.type}</p>
                <p className="text-sm text-stone-700 mt-1">{r.description}</p>
                <p className="text-xs text-stone-500 mt-1">
                  Reported by: {r.reportedBy.fullName} ({r.reportedBy.role})
                  {r.donation ? ` • Donation: ${r.donation.code}` : ''}
                </p>
              </div>
              <div className="flex gap-2">
                {r.status !== 'Resolved' && (
                  <button type="button" onClick={() => resolve(r.id, 'Resolved')} className="btn-primary py-2 text-xs">Mark Resolved</button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
