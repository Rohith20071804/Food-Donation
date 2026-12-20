import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiRequest } from '../../api/client';
import StatusBadge from '../../components/StatusBadge';
import ConfirmModal from '../../components/ConfirmModal';

const CHECKLIST_ITEMS = [
  'NGO name matches the document.',
  'Registration number is present and readable.',
  'Documents are clear and not edited.',
  'Contact details are valid.',
  'Address and service area are provided.',
];

export default function AdminNgoReviewPage() {
  const { id } = useParams();
  const [ngo, setNgo] = useState(null);
  const [checklist, setChecklist] = useState({});
  const [internalNotes, setInternalNotes] = useState('');
  const [reason, setReason] = useState('');
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [confirmAction, setConfirmAction] = useState(null);

  const load = () => {
    apiRequest(`/api/admin/ngos/${id}`).then((res) => {
      setNgo(res.ngo);
      setInternalNotes(res.ngo.internalNotes || '');
      setReason(res.ngo.decisionReason || '');
      try {
        setChecklist(res.ngo.adminChecklistJson ? JSON.parse(res.ngo.adminChecklistJson) : {});
      } catch {
        setChecklist({});
      }
    });
  };

  useEffect(() => {
    load();
  }, [id]);

  const submitDecision = async (decision) => {
    setMsg({ type: '', text: '' });
    if ((decision === 'reject' || decision === 'more_info') && !reason.trim()) {
      setConfirmAction(null);
      return setMsg({ type: 'error', text: 'Please enter a reason. The NGO will see it.' });
    }
    try {
      const res = await apiRequest(`/api/admin/ngos/${id}/decision`, {
        method: 'POST',
        body: JSON.stringify({ decision, checklist, internalNotes, reason }),
      });
      setConfirmAction(null);
      setMsg({ type: 'success', text: res.message });
      load();
    } catch (err) {
      setConfirmAction(null);
      setMsg({ type: 'error', text: err.message });
    }
  };

  if (!ngo) return <div className="max-w-4xl mx-auto px-4 py-12 text-stone-600">Please wait a moment…</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-stone-900">Review NGO Application</h1>
          <p className="text-stone-600 mt-1">{ngo.ngoName} • {ngo.registrationNumber}</p>
        </div>
        <StatusBadge status={ngo.verificationStatus} />
      </div>

      {msg.text && (
        <div role="alert" className={`rounded-xl p-4 text-sm font-medium ${msg.type === 'success' ? 'bg-brand-50 text-brand-800 border border-brand-200' : 'bg-red-50 text-red-800 border border-red-200'}`}>
          {msg.text}
        </div>
      )}

      <div className="card-surface p-6 grid sm:grid-cols-2 gap-4 text-sm">
        <p><strong>Organization type:</strong> {ngo.orgType}</p>
        <p><strong>Year established:</strong> {ngo.yearEstablished}</p>
        <p><strong>Contact person:</strong> {ngo.contactPersonName}</p>
        <p><strong>Email / Phone:</strong> {ngo.user.email} • {ngo.user.phone}</p>
        <p><strong>Office address:</strong> {ngo.officeAddress}</p>
        <p><strong>Areas served:</strong> {ngo.areasServed}</p>
        <p>
          <strong>Registration certificate:</strong>{' '}
          {ngo.certFilePath ? (
            <a href={ngo.certFilePath} target="_blank" rel="noreferrer" className="underline text-brand-700">View Document</a>
          ) : (
            'Demo / Not uploaded'
          )}
        </p>
        <p>
          <strong>Contact person ID:</strong>{' '}
          {ngo.idFilePath ? (
            <a href={ngo.idFilePath} target="_blank" rel="noreferrer" className="underline text-brand-700">View Document</a>
          ) : (
            'Not uploaded'
          )}
        </p>
      </div>

      <div className="card-surface p-6 space-y-4">
        <h2 className="text-lg font-bold text-stone-900">Checklist for admin</h2>
        <div className="space-y-2.5">
          {CHECKLIST_ITEMS.map((item) => (
            <label key={item} className="flex items-center gap-2.5 text-sm text-stone-700 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(checklist[item])}
                onChange={(e) => setChecklist({ ...checklist, [item]: e.target.checked })}
                className="h-4 w-4 rounded border-stone-300 text-brand-600"
              />
              {item}
            </label>
          ))}
        </div>

        <div className="pt-2">
          <label htmlFor="admin-notes" className="block text-sm font-semibold text-stone-800">Internal notes</label>
          <textarea id="admin-notes" rows={2} className="input-field mt-1" value={internalNotes} onChange={(e) => setInternalNotes(e.target.value)} />
        </div>

        <div>
          <label htmlFor="admin-reason" className="block text-sm font-semibold text-stone-800">
            Reason for decision (required for rejection or request for information)
          </label>
          <textarea id="admin-reason" rows={3} className="input-field mt-1" value={reason} onChange={(e) => setReason(e.target.value)} />
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <button type="button" onClick={() => setConfirmAction('approve')} className="btn-primary">Approve NGO</button>
          <button type="button" onClick={() => submitDecision('more_info')} className="btn-warm">Request More Information</button>
          <button type="button" onClick={() => setConfirmAction('reject')} className="btn-danger">Reject Application</button>
          <Link to="/admin/ngo-verification" className="btn-secondary">Back to List</Link>
        </div>
      </div>

      <ConfirmModal
        open={confirmAction === 'approve'}
        title="Approve NGO"
        message={`Approve ${ngo.ngoName}? They will be able to accept donations.`}
        confirmLabel="Approve NGO"
        onConfirm={() => submitDecision('approve')}
        onCancel={() => setConfirmAction(null)}
      />

      <ConfirmModal
        open={confirmAction === 'reject'}
        title="Reject Application"
        message="Reject this application? Please enter a reason. The NGO will see it."
        confirmLabel="Reject Application"
        danger
        onConfirm={() => submitDecision('reject')}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
}
