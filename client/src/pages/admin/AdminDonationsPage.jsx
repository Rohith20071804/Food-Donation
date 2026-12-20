import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../../api/client';
import StatusBadge from '../../components/StatusBadge';

export default function AdminDonationsPage() {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest('/api/admin/donations')
      .then((res) => setDonations(res.donations || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <h1 className="text-3xl font-bold text-stone-900">Donations</h1>
      {loading ? (
        <p className="text-stone-600">Please wait a moment…</p>
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-stone-50 border-b border-stone-200 text-stone-600">
              <tr>
                <th className="px-4 py-3 font-semibold">ID</th>
                <th className="px-4 py-3 font-semibold">Donor</th>
                <th className="px-4 py-3 font-semibold">Food item</th>
                <th className="px-4 py-3 font-semibold">NGO</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {donations.map((d) => (
                <tr key={d.id}>
                  <td className="px-4 py-3 font-semibold text-stone-900">{d.code}</td>
                  <td className="px-4 py-3 text-stone-700">{d.donor.fullName}</td>
                  <td className="px-4 py-3 text-stone-900">{d.foodName} ({d.quantity} {d.unit})</td>
                  <td className="px-4 py-3 text-stone-600">{d.acceptedNgo?.ngoProfile?.ngoName || '—'}</td>
                  <td className="px-4 py-3"><StatusBadge status={d.status} /></td>
                  <td className="px-4 py-3 text-right">
                    <Link to={`/admin/donations/${d.id}`} className="btn-secondary py-1 px-2.5 text-xs">View</Link>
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
