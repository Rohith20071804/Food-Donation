import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { apiRequest } from '../../api/client';
import SafetyBanner from '../../components/SafetyBanner';

export default function NgoDashboardPage() {
  const location = useLocation();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/api/ngo/dashboard')
      .then((res) => setData(res))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const renderBanner = () => {
    if (!data) return null;
    const st = data.verificationStatus;
    if (st === 'approved') {
      return (
        <div className="rounded-2xl border border-brand-200 bg-brand-50 p-4 text-sm text-brand-900 font-medium">
          Your NGO is verified. You can now accept donations.
        </div>
      );
    }
    if (st === 'rejected') {
      return (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 flex flex-wrap items-center justify-between gap-3 text-sm text-red-900">
          <div>
            <p className="font-semibold">Your verification was not approved. Please see the reason and update your details.</p>
            {data.decisionReason && <p className="mt-1">Reason: {data.decisionReason}</p>}
          </div>
          <Link to="/ngo/verification" className="btn-primary py-2 text-xs">Review and Resubmit</Link>
        </div>
      );
    }
    if (st === 'more_info_needed') {
      return (
        <div className="rounded-2xl border border-orange-200 bg-orange-50 p-4 flex flex-wrap items-center justify-between gap-3 text-sm text-orange-900">
          <div>
            <p className="font-semibold">We need a few more details to complete your review.</p>
            {data.decisionReason && <p className="mt-1">Requested: {data.decisionReason}</p>}
          </div>
          <Link to="/ngo/verification" className="btn-warm py-2 text-xs">Add Information</Link>
        </div>
      );
    }
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 flex flex-wrap items-center justify-between gap-3 text-sm text-amber-900">
        <p className="font-medium">Your NGO is under review. You can view your dashboard, but you cannot accept donations yet.</p>
        <Link to="/ngo/verification" className="btn-secondary py-2 text-xs">View Verification</Link>
      </div>
    );
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {location.state?.flash && (
        <div role="status" className="rounded-xl bg-brand-50 border border-brand-200 p-4 text-sm text-brand-800 font-medium">{location.state.flash}</div>
      )}

      <div>
        <h1 className="text-3xl font-bold text-stone-900">Welcome, {data?.ngoName || 'NGO Partner'}</h1>
        <p className="mt-1 text-stone-600">Find available food near you and manage your pickups.</p>
      </div>

      {loading && <p className="text-stone-600">Please wait a moment…</p>}
      {error && <div role="alert" className="rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-800">{error}</div>}

      {data && (
        <>
          {renderBanner()}

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              ['New Donations Nearby', data.summary.newDonationsNearby],
              ['Accepted Pickups', data.summary.acceptedPickups],
              ['Completed Deliveries', data.summary.completedDeliveries],
              ['Open Recipient Requests', data.summary.openRecipientRequests],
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

          <div className="grid sm:grid-cols-3 gap-4">
            <Link to="/ngo/donations" className="card-surface p-5 hover:border-brand-400 transition">
              <h2 className="font-bold text-stone-900">Available Donations</h2>
              <p className="text-sm text-stone-600 mt-1">Browse and accept nearby food donations.</p>
            </Link>
            <Link to="/ngo/pickups" className="card-surface p-5 hover:border-brand-400 transition">
              <h2 className="font-bold text-stone-900">My Pickups</h2>
              <p className="text-sm text-stone-600 mt-1">Manage active pickups and mark deliveries.</p>
            </Link>
            <Link to="/ngo/requests" className="card-surface p-5 hover:border-brand-400 transition">
              <h2 className="font-bold text-stone-900">Recipient Requests</h2>
              <p className="text-sm text-stone-600 mt-1">View open requests and offer help.</p>
            </Link>
          </div>
        </>
      )}

      <SafetyBanner title="Food Safety Reminder for NGOs">
        Check food condition at pickup. Do not accept food that smells, looks or feels unsafe. Use clean containers or vehicles. Distribute food before the safe-to-eat-by time.
      </SafetyBanner>
    </div>
  );
}
