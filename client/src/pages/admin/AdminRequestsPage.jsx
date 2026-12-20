import { useEffect, useState } from 'react';
import { apiRequest } from '../../api/client';
import StatusBadge from '../../components/StatusBadge';

export default function AdminRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest('/api/admin/requests')
      .then((res) => setRequests(res.requests || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <h1 className="text-3xl font-bold text-stone-900">Recipient Requests</h1>
      {loading ? (
        <p className="text-stone-600">Please wait a moment…</p>
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-stone-50 border-b border-stone-200 text-stone-600">
              <tr>
                <th className="px-4 py-3 font-semibold">ID</th>
                <th className="px-4 py-3 font-semibold">Recipient</th>
                <th className="px-4 py-3 font-semibold">Area</th>
                <th className="px-4 py-3 font-semibold">People</th>
                <th className="px-4 py-3 font-semibold">NGO</th>
                <th className="px-4 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {requests.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-3 font-semibold text-stone-900">{r.code}</td>
                  <td className="px-4 py-3 text-stone-700">{r.recipient.fullName}</td>
                  <td className="px-4 py-3 text-stone-600">{r.area} {r.pinCode}</td>
                  <td className="px-4 py-3 text-stone-700">{r.peopleNotes || r.peopleCount}</td>
                  <td className="px-4 py-3 text-stone-600">{r.matchedNgo?.ngoProfile?.ngoName || '—'}</td>
                  <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
