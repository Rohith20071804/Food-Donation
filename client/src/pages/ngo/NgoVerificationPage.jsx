import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../../api/client';
import StatusBadge from '../../components/StatusBadge';

const STATUS_MSG = {
  submitted: 'We have received your details.',
  under_review: 'Our team is reviewing your NGO.',
  approved: 'Your NGO has been verified.',
  more_info_needed: 'Please add the details listed below.',
  rejected: 'We were not able to approve your NGO at this time.',
};

export default function NgoVerificationPage() {
  const [ngo, setNgo] = useState(null);
  const [officeAddress, setOfficeAddress] = useState('');
  const [areasServed, setAreasServed] = useState('');
  const [certFile, setCertFile] = useState(null);
  const [idFile, setIdFile] = useState(null);
  const [msg, setMsg] = useState({ type: '', text: '' });

  const load = () => {
    apiRequest('/api/ngo/verification').then((res) => {
      setNgo(res.ngoProfile);
      setOfficeAddress(res.ngoProfile?.officeAddress || '');
      setAreasServed(res.ngoProfile?.areasServed || '');
    });
  };

  useEffect(() => {
    load();
  }, []);

  const handleResubmit = async (e) => {
    e.preventDefault();
    setMsg({ type: '', text: '' });
    const fd = new FormData();
    fd.append('officeAddress', officeAddress);
    fd.append('areasServed', areasServed);
    if (certFile) fd.append('certFile', certFile);
    if (idFile) fd.append('idFile', idFile);

    try {
      const res = await apiRequest('/api/ngo/verification', { method: 'POST', body: fd });
      setMsg({ type: 'success', text: res.message });
      load();
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  if (!ngo) return <div className="max-w-3xl mx-auto px-4 py-12 text-stone-600">Please wait a moment…</div>;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-stone-900">NGO Verification</h1>
        <p className="mt-2 text-stone-600">
          We review every NGO to help keep donors and recipients safe. This usually requires checking your documents and contact details.
        </p>
      </div>

      <div className="card-surface p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-sm font-semibold text-stone-700">Submitted → Under Review → Decision Made</span>
          <StatusBadge status={ngo.verificationStatus} />
        </div>
        <p className="text-sm font-medium text-stone-800">{STATUS_MSG[ngo.verificationStatus]}</p>
        {ngo.decisionReason && (
          <div className="rounded-xl bg-orange-50 border border-orange-200 p-4 text-sm text-orange-900">
            <strong>Admin note:</strong> {ngo.decisionReason}
          </div>
        )}
      </div>

      <div className="card-surface p-6 space-y-3 text-sm">
        <h2 className="text-lg font-bold text-stone-900">Documents list</h2>
        <ul className="space-y-2 text-stone-700">
          <li>Registration certificate: <strong>{ngo.certFilePath ? 'uploaded' : 'missing'}</strong></li>
          <li>Contact person ID: <strong>{ngo.idFilePath ? 'uploaded' : 'missing'}</strong></li>
          <li>Address details: <strong>{ngo.officeAddress ? 'completed' : 'missing'}</strong></li>
        </ul>
      </div>

      {msg.text && (
        <div role="alert" className={`rounded-xl p-4 text-sm font-medium ${msg.type === 'success' ? 'bg-brand-50 text-brand-800 border border-brand-200' : 'bg-red-50 text-red-800 border border-red-200'}`}>
          {msg.text}
        </div>
      )}

      <form onSubmit={handleResubmit} className="card-surface p-6 space-y-4">
        <h2 className="text-lg font-bold text-stone-900">Update Details &amp; Documents</h2>
        <div>
          <label htmlFor="ver-addr" className="block text-sm font-semibold text-stone-800">Office address</label>
          <input id="ver-addr" className="input-field mt-1" value={officeAddress} onChange={(e) => setOfficeAddress(e.target.value)} />
        </div>
        <div>
          <label htmlFor="ver-areas" className="block text-sm font-semibold text-stone-800">Areas you serve</label>
          <input id="ver-areas" className="input-field mt-1" value={areasServed} onChange={(e) => setAreasServed(e.target.value)} />
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="ver-cert" className="block text-sm font-semibold text-stone-800">Upload registration certificate</label>
            <input id="ver-cert" type="file" accept=".pdf,.jpg,.jpeg,.png" className="mt-1 block w-full text-sm" onChange={(e) => setCertFile(e.target.files?.[0] || null)} />
          </div>
          <div>
            <label htmlFor="ver-id" className="block text-sm font-semibold text-stone-800">Upload contact person ID</label>
            <input id="ver-id" type="file" accept=".pdf,.jpg,.jpeg,.png" className="mt-1 block w-full text-sm" onChange={(e) => setIdFile(e.target.files?.[0] || null)} />
          </div>
        </div>
        <div className="flex flex-wrap gap-3 pt-2">
          <button type="submit" className="btn-primary">Upload Document &amp; Update Details</button>
          <Link to="/contact" className="btn-secondary">Contact Support</Link>
        </div>
      </form>
    </div>
  );
}
