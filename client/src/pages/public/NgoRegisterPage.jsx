import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

const ORG_TYPES = ['Trust', 'Society', 'Charity', 'Community Group', 'Other'];
const DRAFT_KEY = 'foodbridge_ngo_reg_draft';

export default function NgoRegisterPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    ngoName: '',
    registrationNumber: '',
    orgType: 'Trust',
    yearEstablished: '',
    contactPersonName: '',
    email: '',
    phone: '',
    officeAddress: '',
    areasServed: '',
    pickupCapacity: '',
    password: '',
    confirmPassword: '',
    confirmTrue: false,
    agreeTerms: false,
    agreeFoodSafety: false,
  });
  const [certFile, setCertFile] = useState(null);
  const [idFile, setIdFile] = useState(null);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        setForm((prev) => ({ ...prev, ...parsed, password: '', confirmPassword: '' }));
      }
    } catch {
      // ignore
    }
  }, []);

  const handleSaveLater = () => {
    const { password, confirmPassword, ...rest } = form;
    localStorage.setItem(DRAFT_KEY, JSON.stringify(rest));
    setInfo('Your changes have been saved.');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');

    if (!form.ngoName.trim()) return setError("Please enter your NGO's official name.");
    if (!form.registrationNumber.trim()) return setError('Please enter your registration number.');
    if (!certFile) return setError('Please upload your registration certificate.');
    if (!form.confirmTrue) return setError('Please confirm that your details are true.');
    if (!form.agreeTerms || !form.agreeFoodSafety) {
      return setError('Please accept the Terms and Conditions to continue.');
    }
    if (form.password.length < 8) return setError('Your password must have at least 8 characters.');
    if (!/[a-zA-Z]/.test(form.password) || !/[0-9]/.test(form.password)) {
      return setError('Use at least 8 characters with letters and numbers.');
    }
    if (form.password !== form.confirmPassword) {
      return setError('Passwords do not match. Please try again.');
    }

    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, String(v)));
    fd.append('certFile', certFile);
    if (idFile) fd.append('idFile', idFile);

    setSubmitting(true);
    try {
      const res = await apiRequest('/api/auth/register/ngo', { method: 'POST', body: fd });
      localStorage.removeItem(DRAFT_KEY);
      login(res.token, res.user, false);
      navigate('/ngo/dashboard', { state: { flash: res.message } });
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again in a few minutes.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="card-surface p-6 sm:p-8">
        <h1 className="text-3xl font-bold text-stone-900">Register Your NGO</h1>
        <p className="mt-2 text-stone-600">
          Join FoodBridge to receive and distribute surplus food. Our team reviews every NGO before approval, so please share accurate details.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
          {error && <div role="alert" className="rounded-xl bg-red-50 border border-red-200 p-3.5 text-sm text-red-800">{error}</div>}
          {info && <div role="status" className="rounded-xl bg-brand-50 border border-brand-200 p-3.5 text-sm text-brand-800">{info}</div>}

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="ngo-name" className="block text-sm font-semibold text-stone-800">NGO name</label>
              <input id="ngo-name" type="text" className="input-field mt-1" value={form.ngoName} onChange={(e) => setForm({ ...form, ngoName: e.target.value })} />
              <p className="mt-1 text-xs text-stone-500">Enter the official registered name.</p>
            </div>
            <div>
              <label htmlFor="ngo-reg" className="block text-sm font-semibold text-stone-800">Registration number</label>
              <input id="ngo-reg" type="text" className="input-field mt-1" value={form.registrationNumber} onChange={(e) => setForm({ ...form, registrationNumber: e.target.value })} />
              <p className="mt-1 text-xs text-stone-500">Enter the number given on your registration certificate.</p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="ngo-type" className="block text-sm font-semibold text-stone-800">Type of organization</label>
              <select id="ngo-type" className="input-field mt-1" value={form.orgType} onChange={(e) => setForm({ ...form, orgType: e.target.value })}>
                {ORG_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
              <p className="mt-1 text-xs text-stone-500">Choose one: Trust, Society, Charity, Community Group, Other.</p>
            </div>
            <div>
              <label htmlFor="ngo-year" className="block text-sm font-semibold text-stone-800">Year of establishment</label>
              <input id="ngo-year" type="text" className="input-field mt-1" value={form.yearEstablished} onChange={(e) => setForm({ ...form, yearEstablished: e.target.value })} />
              <p className="mt-1 text-xs text-stone-500">Enter the year your NGO started.</p>
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="ngo-contact" className="block text-sm font-semibold text-stone-800">Contact person name</label>
              <input id="ngo-contact" type="text" className="input-field mt-1" value={form.contactPersonName} onChange={(e) => setForm({ ...form, contactPersonName: e.target.value })} />
              <p className="mt-1 text-xs text-stone-500">The person we should contact about your account.</p>
            </div>
            <div>
              <label htmlFor="ngo-email" className="block text-sm font-semibold text-stone-800">Email address</label>
              <input id="ngo-email" type="email" className="input-field mt-1" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              <p className="mt-1 text-xs text-stone-500">Use an email you check regularly.</p>
            </div>
            <div>
              <label htmlFor="ngo-phone" className="block text-sm font-semibold text-stone-800">Mobile number</label>
              <input id="ngo-phone" type="tel" className="input-field mt-1" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              <p className="mt-1 text-xs text-stone-500">Add a number that is active during pickup hours.</p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="ngo-address" className="block text-sm font-semibold text-stone-800">Office address</label>
              <input id="ngo-address" type="text" className="input-field mt-1" value={form.officeAddress} onChange={(e) => setForm({ ...form, officeAddress: e.target.value })} />
              <p className="mt-1 text-xs text-stone-500">Enter your full address.</p>
            </div>
            <div>
              <label htmlFor="ngo-areas" className="block text-sm font-semibold text-stone-800">Areas you serve</label>
              <input id="ngo-areas" type="text" className="input-field mt-1" value={form.areasServed} onChange={(e) => setForm({ ...form, areasServed: e.target.value })} />
              <p className="mt-1 text-xs text-stone-500">List the cities, areas or communities you support.</p>
            </div>
          </div>

          <div>
            <label htmlFor="ngo-capacity" className="block text-sm font-semibold text-stone-800">Pickup capacity (optional)</label>
            <input id="ngo-capacity" type="text" className="input-field mt-1" value={form.pickupCapacity} onChange={(e) => setForm({ ...form, pickupCapacity: e.target.value })} />
            <p className="mt-1 text-xs text-stone-500">Tell us if you have a vehicle, cold storage or volunteers.</p>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="ngo-cert" className="block text-sm font-semibold text-stone-800">Upload registration certificate</label>
              <input id="ngo-cert" type="file" accept=".pdf,.jpg,.jpeg,.png" className="mt-1 block w-full text-sm text-stone-700 file:mr-3 file:rounded-xl file:border-0 file:bg-brand-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-brand-800" onChange={(e) => setCertFile(e.target.files?.[0] || null)} />
              <p className="mt-1 text-xs text-stone-500">Upload a clear PDF or image (max 5 MB).</p>
            </div>
            <div>
              <label htmlFor="ngo-id" className="block text-sm font-semibold text-stone-800">Upload ID of contact person</label>
              <input id="ngo-id" type="file" accept=".pdf,.jpg,.jpeg,.png" className="mt-1 block w-full text-sm text-stone-700 file:mr-3 file:rounded-xl file:border-0 file:bg-brand-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-brand-800" onChange={(e) => setIdFile(e.target.files?.[0] || null)} />
              <p className="mt-1 text-xs text-stone-500">Upload a clear photo or scan (max 5 MB).</p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="ngo-pw" className="block text-sm font-semibold text-stone-800">Password</label>
              <input id="ngo-pw" type="password" className="input-field mt-1" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
              <p className="mt-1 text-xs text-stone-500">Use at least 8 characters with letters and numbers.</p>
            </div>
            <div>
              <label htmlFor="ngo-cpw" className="block text-sm font-semibold text-stone-800">Confirm password</label>
              <input id="ngo-cpw" type="password" className="input-field mt-1" value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} />
            </div>
          </div>

          <div className="space-y-2.5 pt-2">
            <label className="flex items-start gap-2.5 text-sm text-stone-700 cursor-pointer">
              <input type="checkbox" checked={form.confirmTrue} onChange={(e) => setForm({ ...form, confirmTrue: e.target.checked })} className="mt-1 h-4 w-4 rounded border-stone-300 text-brand-600" />
              <span>I confirm that all details are true.</span>
            </label>
            <label className="flex items-start gap-2.5 text-sm text-stone-700 cursor-pointer">
              <input type="checkbox" checked={form.agreeTerms} onChange={(e) => setForm({ ...form, agreeTerms: e.target.checked })} className="mt-1 h-4 w-4 rounded border-stone-300 text-brand-600" />
              <span>I agree to the <Link to="/terms" className="underline text-brand-700">Terms and Conditions</Link> and <Link to="/privacy" className="underline text-brand-700">Privacy Notice</Link>.</span>
            </label>
            <label className="flex items-start gap-2.5 text-sm text-stone-700 cursor-pointer">
              <input type="checkbox" checked={form.agreeFoodSafety} onChange={(e) => setForm({ ...form, agreeFoodSafety: e.target.checked })} className="mt-1 h-4 w-4 rounded border-stone-300 text-brand-600" />
              <span>I will follow food safety guidelines when collecting and distributing food.</span>
            </label>
          </div>

          <div className="rounded-xl bg-cream-100 p-4 text-sm text-stone-700">
            <strong>What Happens Next:</strong> After you submit, our team will review your details. We may contact you for more information. You will receive an email once a decision is made.
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button type="submit" disabled={submitting} className="btn-primary">{submitting ? 'Please wait a moment…' : 'Submit for Verification'}</button>
            <button type="button" onClick={handleSaveLater} className="btn-secondary">Save and Continue Later</button>
            <Link to="/login" className="text-sm font-semibold text-brand-700 hover:underline">Already registered? Log in</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
