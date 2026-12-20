import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiRequest } from '../../api/client';
import StatusBadge from '../../components/StatusBadge';
import TrackingTimeline from '../../components/TrackingTimeline';
import SafetyBanner from '../../components/SafetyBanner';
import EmptyState from '../../components/EmptyState';

export default function TrackPage() {
  const { donationId } = useParams();
  const [query, setQuery] = useState(donationId || '');
  const [donation, setDonation] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const searchDonation = async (codeToSearch) => {
    const clean = (codeToSearch || '').trim().toUpperCase();
    if (!clean) return;
    setLoading(true);
    setError('');
    setDonation(null);
    try {
      const res = await apiRequest(`/api/public/track/${encodeURIComponent(clean)}`);
      setDonation(res.donation);
    } catch (err) {
      setError(err.message || 'We could not find a donation with this ID. Please check the number and try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (donationId) {
      setQuery(donationId);
      searchDonation(donationId);
    }
  }, [donationId]);

  const handleSubmit = (e) => {
    e.preventDefault();
    searchDonation(query);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div>
        <h1 className="text-3xl sm:text-4xl font-bold text-stone-900">Track Your Donation</h1>
        <p className="mt-2 text-stone-700">See where your donation is, from listing to delivery.</p>
      </div>

      <form onSubmit={handleSubmit} className="card-surface p-4 sm:p-6 flex flex-col sm:flex-row gap-3">
        <label htmlFor="track-id" className="sr-only">Enter donation ID</label>
        <input id="track-id" type="text" placeholder="Enter donation ID (e.g. FB-1001)" className="input-field flex-1" value={query} onChange={(e) => setQuery(e.target.value)} />
        <button type="submit" disabled={loading} className="btn-primary shrink-0">{loading ? 'Please wait a moment…' : 'Track'}</button>
      </form>

      {error && <EmptyState title="No donation found" message={error} />}

      {donation && (
        <div className="card-surface p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-stone-200 pb-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-stone-500">Donation ID: {donation.code}</p>
              <h2 className="mt-1 text-2xl font-bold text-stone-900">{donation.foodName} ({donation.quantity} {donation.unit})</h2>
              <p className="text-sm text-stone-600 mt-1">{donation.pickupArea} {donation.pickupPin} • {donation.foodType}</p>
            </div>
            <StatusBadge status={donation.status} />
          </div>

          {donation.status === 'Expired' && (
            <div className="rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-900">
              Your donation was not collected in time. Please do not leave the food out for long. If it is no longer safe, please dispose of it properly.
            </div>
          )}

          <TrackingTimeline donation={donation} />

          <div className="flex flex-wrap gap-3 pt-2">
            <Link to="/contact" className="btn-secondary">Report a Problem</Link>
          </div>
        </div>
      )}

      <SafetyBanner title="Safety Note">
        If you cannot hand over the food within the safe-to-eat time, do not donate it. Safety comes first.
      </SafetyBanner>
    </div>
  );
}
