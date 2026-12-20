import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../../api/client';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';

export default function AdminNgoListPage() {
  const [ngos, setNgos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest('/api/admin/ngos')
      .then((res) => setNgos(res.ngos || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <h1 className="text-3xl font-bold text-stone-900">NGO Verification</h1>

      {loading ? (
        <p className="text-stone-600">Please wait a moment…</p>
      ) : ngos.length === 0 ? (
        <EmptyState message="All NGO applications have been reviewed. Great work!" />
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-stone-50 border-b border-stone-200 text-stone-600">
              <tr>
                <th className="px-4 py-3 font-semibold">NGO name</th>
                <th className="px-4 py-3 font-semibold">Registration number</th>
                <th className="px-4 py-3 font-semibold">Areas served</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {ngos.map((n) => (
                <tr key={n.id}>
                  <td className="px-4 py-3 font-semibold text-stone-900">{n.ngoName}</td>
                  <td className="px-4 py-3 text-stone-600">{n.registrationNumber}</td>
                  <td className="px-4 py-3 text-stone-600">{n.areasServed}</td>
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
    </div>
  );
}
