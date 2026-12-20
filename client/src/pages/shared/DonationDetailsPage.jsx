import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { apiRequest } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/StatusBadge';
import SafetyBanner from '../../components/SafetyBanner';
import ConfirmModal from '../../components/ConfirmModal';
import RouteMap from '../../components/RouteMap';

export default function DonationDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [donation, setDonation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [flash, setFlash] = useState('');
  const [cancelModal, setCancelModal] = useState(false);
  const [editModal, setEditModal] = useState(false);
  const [editForm, setEditForm] = useState({ foodName: '', quantity: '', pickupAddress: '', specialInstructions: '' });
  const [reportModal, setReportModal] = useState(false);
  const [reportDesc, setReportDesc] = useState('');
  const [myCoords, setMyCoords] = useState(null);

  useEffect(() => {
    if (user?.role === 'ngo' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setMyCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => {}
      );
    }
  }, [user?.role]);

  const load = () => {
    setLoading(true);
    apiRequest(`/api/donations/${id}`)
      .then((res) => {
        setDonation(res.donation);
        setEditForm({
          foodName: res.donation.foodName || '',
          quantity: res.donation.quantity || '',
          pickupAddress: res.donation.pickupAddress || '',
          specialInstructions: res.donation.specialInstructions || '',
        });
      })
      .catch((err) => setError(err.message || 'We could not find this donation. It may have been removed.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [id]);

  const handleDonorEdit = async () => {
    setError('');
    try {
      const res = await apiRequest(`/api/donor/donations/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(editForm),
      });
      setEditModal(false);
      setFlash(res.message);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDonorCancel = async () => {
    setCancelModal(false);
    try {
      const res = await apiRequest(`/api/donor/donations/${id}/cancel`, { method: 'POST', body: JSON.stringify({}) });
      setFlash(res.message);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleNgoAccept = async () => {
    setError('');
    try {
      const res = await apiRequest(`/api/ngo/donations/${id}/accept`, { method: 'POST' });
      setFlash(res.message);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleNgoStatus = async (status) => {
    setError('');
    try {
      const res = await apiRequest(`/api/ngo/donations/${id}/status`, {
        method: 'POST',
        body: JSON.stringify({ status }),
      });
      setFlash(res.message);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAdminRemove = async () => {
    try {
      await apiRequest(`/api/admin/donations/${id}`, { method: 'DELETE' });
      navigate('/admin/donations');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleReportSubmit = async () => {
    try {
      const res = await apiRequest('/api/reports', {
        method: 'POST',
        body: JSON.stringify({
          donationId: id,
          type: 'Food Safety Concern',
          description: reportDesc,
        }),
      });
      setReportModal(false);
      setReportDesc('');
      setFlash(res.message);
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <div className="max-w-4xl mx-auto px-4 py-12 text-stone-600">Please wait a moment…</div>;
  if (error && !donation) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="card-surface p-8 text-center">
          <p className="text-red-800 font-medium">{error}</p>
        </div>
      </div>
    );
  }

  const fmt = (dt) =>
    dt ? new Date(dt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '—';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-stone-500">Donation ID: {donation.code}</p>
          <h1 className="mt-1 text-3xl font-bold text-stone-900">Donation Details</h1>
        </div>
        <StatusBadge status={donation.status} />
      </div>

      {flash && <div role="status" className="rounded-xl bg-brand-50 border border-brand-200 p-4 text-sm text-brand-800 font-medium">{flash}</div>}
      {error && <div role="alert" className="rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-800">{error}</div>}

      {donation.status === 'Accepted' && donation.ngoName && (
        <div className="rounded-xl bg-sky-50 border border-sky-200 p-4 text-sm text-sky-900 font-medium">
          {donation.ngoName} has accepted this donation.
        </div>
      )}
      {donation.status === 'Cancelled' && (
        <div className="rounded-xl bg-stone-100 border border-stone-300 p-4 text-sm text-stone-800">
          This donation has been cancelled by the donor.
        </div>
      )}
      {donation.status === 'Expired' && (
        <div className="rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-900">
          This donation has expired because the safe-to-eat time has passed.
        </div>
      )}

      <div className="card-surface p-6 sm:p-8 grid sm:grid-cols-2 gap-6 text-sm">
        <div className="space-y-3">
          <h2 className="text-lg font-bold text-stone-900">Food</h2>
          <p><strong>Name:</strong> {donation.foodName}</p>
          <p><strong>Category:</strong> {donation.foodCategory}</p>
          <p><strong>Type:</strong> {donation.foodType}</p>
          <p><strong>Quantity:</strong> {donation.quantity} {donation.unit}</p>
          <p><strong>Prepared on:</strong> {fmt(donation.preparedAt)}</p>
          <p><strong>Safe to eat until:</strong> {fmt(donation.safeToEatUntil)}</p>
          <p><strong>Storage condition:</strong> {donation.storageCondition}</p>
          <p><strong>Packaging:</strong> {donation.packaging}</p>
          <p><strong>Allergens:</strong> {donation.allergens || 'None listed'}</p>
        </div>

        <div className="space-y-3">
          <h2 className="text-lg font-bold text-stone-900">Pickup &amp; Contacts</h2>
          <p><strong>Pickup address:</strong> {donation.pickupAddress}</p>
          {donation.latitude && donation.longitude && (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-brand-800">
                GPS Coordinates: {donation.latitude.toFixed(5)}, {donation.longitude.toFixed(5)}
              </p>
              <RouteMap
                userLat={user?.role === 'ngo' ? (myCoords?.lat ?? user?.latitude) : null}
                userLng={user?.role === 'ngo' ? (myCoords?.lng ?? user?.longitude) : null}
                pickupLat={donation.latitude}
                pickupLng={donation.longitude}
                userLabel={myCoords ? 'Your Live GPS' : (user?.ngoProfile?.ngoName || 'Your NGO')}
                pickupLabel={`${donation.code} Pickup`}
                heightClass="h-52"
              />
            </div>
          )}
          <p><strong>Pickup window:</strong> {fmt(donation.pickupWindowStart)} – {fmt(donation.pickupWindowEnd)}</p>
          <p><strong>Special instructions:</strong> {donation.specialInstructions || 'None'}</p>

          <div className="pt-2 border-t border-stone-200 space-y-1.5">
            <p><strong>Donor:</strong> {donation.donorName}</p>
            {donation.donorPhone && <p><strong>Donor contact:</strong> {donation.donorContactPerson} ({donation.donorPhone})</p>}
            {donation.ngoName && <p><strong>NGO:</strong> {donation.ngoName}</p>}
            {donation.ngoPhone && <p><strong>NGO contact:</strong> {donation.ngoPhone}</p>}
          </div>

          {donation.photoPath && (
            <div className="pt-2">
              <img src={donation.photoPath} alt={donation.foodName} className="rounded-xl max-h-48 w-full object-cover border border-stone-200" />
            </div>
          )}
        </div>
      </div>

      <SafetyBanner title="Safety Reminder Box">
        Check the safe-to-eat time before collecting. If the food looks, smells or feels unsafe, do not collect or serve it.
      </SafetyBanner>

      <div className="flex flex-wrap gap-3">
        {user?.role === 'donor' && (
          <>
            {donation.status === 'Pending' && (
              <button type="button" onClick={() => setEditModal(true)} className="btn-secondary">Edit Donation</button>
            )}
            {['Pending', 'Accepted', 'On the Way'].includes(donation.status) && (
              <button type="button" onClick={() => setCancelModal(true)} className="btn-danger">Cancel Donation</button>
            )}
            <Link to={`/track/${donation.code}`} className="btn-primary">Track Donation</Link>
          </>
        )}

        {user?.role === 'ngo' && (
          <>
            {donation.status === 'Pending' && (
              <button type="button" onClick={handleNgoAccept} className="btn-primary">Accept Donation</button>
            )}
            {donation.acceptedNgoId === user.id && donation.status === 'Accepted' && (
              <button type="button" onClick={() => handleNgoStatus('On the Way')} className="btn-primary">Mark On the Way</button>
            )}
            {donation.acceptedNgoId === user.id && ['Accepted', 'On the Way'].includes(donation.status) && (
              <button type="button" onClick={() => handleNgoStatus('Collected')} className="btn-primary">Mark as Collected</button>
            )}
            {donation.acceptedNgoId === user.id && donation.status === 'Collected' && (
              <button type="button" onClick={() => handleNgoStatus('Delivered')} className="btn-primary">Mark as Delivered</button>
            )}
            {donation.donorPhone && (
              <>
                <a href={`tel:${donation.donorPhone}`} className="btn-secondary">Contact Donor</a>
                <a
                  href={
                    donation.latitude && donation.longitude
                      ? `https://www.google.com/maps/dir/?api=1&destination=${donation.latitude},${donation.longitude}`
                      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(donation.pickupAddress)}`
                  }
                  target="_blank"
                  rel="noreferrer"
                  className="btn-secondary"
                >
                  Get Directions (GPS)
                </a>
              </>
            )}
          </>
        )}

        {user?.role === 'admin' && (
          <>
            <Link to={`/track/${donation.code}`} className="btn-secondary">View History</Link>
            <button type="button" onClick={handleAdminRemove} className="btn-danger">Remove Listing</button>
          </>
        )}

        <button type="button" onClick={() => setReportModal(true)} className="btn-secondary">Report Issue</button>
      </div>

      <ConfirmModal open={editModal} title="Edit Donation" confirmLabel="Save Changes" onConfirm={handleDonorEdit} onCancel={() => setEditModal(false)}>
        <div className="space-y-3 text-sm">
          <div>
            <label htmlFor="edit-food" className="block font-semibold text-stone-700">Food name</label>
            <input id="edit-food" className="input-field mt-1" value={editForm.foodName} onChange={(e) => setEditForm({ ...editForm, foodName: e.target.value })} />
          </div>
          <div>
            <label htmlFor="edit-qty" className="block font-semibold text-stone-700">Quantity</label>
            <input id="edit-qty" className="input-field mt-1" value={editForm.quantity} onChange={(e) => setEditForm({ ...editForm, quantity: e.target.value })} />
          </div>
          <div>
            <label htmlFor="edit-addr" className="block font-semibold text-stone-700">Pickup address</label>
            <input id="edit-addr" className="input-field mt-1" value={editForm.pickupAddress} onChange={(e) => setEditForm({ ...editForm, pickupAddress: e.target.value })} />
          </div>
          <div>
            <label htmlFor="edit-inst" className="block font-semibold text-stone-700">Special instructions</label>
            <input id="edit-inst" className="input-field mt-1" value={editForm.specialInstructions} onChange={(e) => setEditForm({ ...editForm, specialInstructions: e.target.value })} />
          </div>
        </div>
      </ConfirmModal>

      <ConfirmModal
        open={cancelModal}
        title="Cancel Donation"
        message="Are you sure you want to cancel this donation?"
        confirmLabel="Cancel Donation"
        danger
        onConfirm={handleDonorCancel}
        onCancel={() => setCancelModal(false)}
      />

      <ConfirmModal
        open={reportModal}
        title="Report a Problem"
        message="Describe the food safety or listing issue for our admin team."
        confirmLabel="Submit Report"
        onConfirm={handleReportSubmit}
        onCancel={() => setReportModal(false)}
      >
        <textarea rows={3} className="input-field" placeholder="Please describe the problem clearly." value={reportDesc} onChange={(e) => setReportDesc(e.target.value)} />
      </ConfirmModal>
    </div>
  );
}
