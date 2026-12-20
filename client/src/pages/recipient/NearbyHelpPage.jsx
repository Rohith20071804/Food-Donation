import { useEffect, useState } from 'react';
import { apiRequest } from '../../api/client';
import EmptyState from '../../components/EmptyState';

export default function NearbyHelpPage() {
  const [ngos, setNgos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest('/api/recipient/nearby-ngos')
      .then((res) => setNgos(res.ngos || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-stone-900">Nearby Help</h1>
        <p className="mt-1 text-stone-600">Verified NGOs and their areas of service.</p>
      </div>

      {loading ? (
        <p className="text-stone-600">Please wait a moment…</p>
      ) : ngos.length === 0 ? (
        <EmptyState message="We could not find an NGO in your area right now. We will keep looking and update you." />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {ngos.map((n) => (
            <div key={n.id} className="card-surface p-5 space-y-2">
              <h2 className="text-lg font-bold text-stone-900">{n.ngoName}</h2>
              <p className="text-sm text-stone-700"><strong>Areas served:</strong> {n.areasServed}</p>
              <p className="text-sm text-stone-600"><strong>Office:</strong> {n.officeAddress}</p>
              <p className="text-sm font-semibold text-brand-700">Phone: {n.phone}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
