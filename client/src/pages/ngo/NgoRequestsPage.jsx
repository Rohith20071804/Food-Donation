import { useEffect, useState } from 'react';
import { apiRequest } from '../../api/client';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';

export default function NgoRequestsPage() {
  const [approved, setApproved] = useState(true);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState({ type: '', text: '' });

  const load = () => {
    setLoading(true);
    apiRequest('/api/ngo/requests')
      .then((res) => {
        setApproved(res.approved);
        setRequests(res.requests || []);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const offerHelp = async (id) => {
    setMsg({ type: '', text: '' });
    try {
      const res = await apiRequest(`/api/ngo/requests/${id}/offer`, { method: 'POST' });
      setMsg({ type: 'success', text: res.message });
      load();
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  const updateStatus = async (id, status) => {
    try {
      const res = await apiRequest(`/api/ngo/requests/${id}/status`, {
        method: 'POST',
        body: JSON.stringify({ status }),
      });
      setMsg({ type: 'success', text: res.message });
      load();
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <h1 className="text-3xl font-bold text-stone-900">Recipient Requests</h1>

      {msg.text && (
        <div role="alert" className={`rounded-xl p-4 text-sm font-medium ${msg.type === 'success' ? 'bg-brand-50 text-brand-800 border border-brand-200' : 'bg-red-50 text-red-800 border border-red-200'}`}>
          {msg.text}
        </div>
      )}

      {loading ? (
        <p className="text-stone-600">Please wait a moment…</p>
      ) : !approved ? (
        <EmptyState message="Requests will appear here once your NGO is approved." />
      ) : requests.length === 0 ? (
        <EmptyState message="There are no open requests in your area at the moment." />
      ) : (
        <div className="grid sm:grid-cols-2 gap-5">
          {requests.map((r) => (
            <div key={r.id} className="card-surface p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-stone-500">{r.code}</span>
                <StatusBadge status={r.status} />
              </div>
              <h2 className="text-lg font-bold text-stone-900">{r.recipientName} • {r.area} {r.pinCode}</h2>
              <p className="text-sm text-stone-700"><strong>People:</strong> {r.peopleNotes || r.peopleCount}</p>
              <p className="text-sm text-stone-700"><strong>Food preference:</strong> {r.foodPreference || 'No preference'}</p>
              {r.matchedToMe && r.recipientPhone && (
                <p className="text-sm font-semibold text-brand-800">Phone: {r.recipientPhone}</p>
              )}

              <div className="pt-2 flex flex-wrap gap-2">
                {r.status === 'Request Received' && (
                  <button type="button" onClick={() => offerHelp(r.id)} className="btn-primary py-2 text-xs">Offer Help</button>
                )}
                {r.matchedToMe && r.status === 'NGO Matched' && (
                  <>
                    <button type="button" onClick={() => updateStatus(r.id, 'Food on the Way')} className="btn-primary py-2 text-xs">Food on the Way</button>
                    <button type="button" onClick={() => updateStatus(r.id, 'Ready for Pickup')} className="btn-secondary py-2 text-xs">Ready for Pickup</button>
                  </>
                )}
                {r.matchedToMe && ['NGO Matched', 'Food on the Way', 'Ready for Pickup'].includes(r.status) && (
                  <button type="button" onClick={() => updateStatus(r.id, 'Completed')} className="btn-warm py-2 text-xs">Mark Completed</button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
