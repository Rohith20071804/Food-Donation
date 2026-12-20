import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

const DONOR_TYPES = ['Individual', 'Restaurant', 'Caterer', 'Hotel', 'Grocery or Shop', 'Event Host', 'Other'];

export default function DonorRegisterPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    donorType: 'Individual',
    fullName: '',
    organizationName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    address: '',
    area: '',
    agreeTerms: false,
    agreeFoodSafety: false,
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.fullName.trim()) return setError('Please enter your full name.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) return setError('Please enter a valid email address.');
    if (form.phone.replace(/\D/g, '').length < 7) return setError('Please enter a valid mobile number.');
    if (form.password.length < 8) return setError('Your password must have at least 8 characters.');
    if (!/[a-zA-Z]/.test(form.password) || !/[0-9]/.test(form.password)) {
      return setError('Use at least 8 characters with letters and numbers.');
    }
    if (form.password !== form.confirmPassword) return setError('Passwords do not match. Please try again.');
    if (!form.agreeTerms || !form.agreeFoodSafety) {
      return setError('Please accept the Terms and Conditions to continue.');
    }

    setSubmitting(true);
    try {
      const res = await apiRequest('/api/auth/register/donor', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      login(res.token, res.user, false);
      navigate('/donor/dashboard', { state: { flash: res.message } });
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again in a few minutes.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="card-surface p-6 sm:p-8">
        <h1 className="text-3xl font-bold text-stone-900">Become a Food Donor</h1>
        <p className="mt-2 text-stone-600">
          Share your surplus food with those who need it. Registration takes about two minutes.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
          {error && <div role="alert" className="rounded-xl bg-red-50 border border-red-200 p-3.5 text-sm text-red-800">{error}</div>}

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="donor-type" className="block text-sm font-semibold text-stone-800">Donor type</label>
              <select id="donor-type" className="input-field mt-1" value={form.donorType} onChange={(e) => setForm({ ...form, donorType: e.target.value })}>
                {DONOR_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
              <p className="mt-1 text-xs text-stone-500">Choose one: Individual, Restaurant, Caterer, Hotel, Grocery or Shop, Event Host, Other.</p>
            </div>
            <div>
              <label htmlFor="donor-name" className="block text-sm font-semibold text-stone-800">Full name</label>
              <input id="donor-name" type="text" className="input-field mt-1" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
              <p className="mt-1 text-xs text-stone-500">Enter your name as it appears on your ID.</p>
            </div>
          </div>

          <div>
            <label htmlFor="donor-org" className="block text-sm font-semibold text-stone-800">Organization name (optional)</label>
            <input id="donor-org" type="text" className="input-field mt-1" value={form.organizationName} onChange={(e) => setForm({ ...form, organizationName: e.target.value })} />
            <p className="mt-1 text-xs text-stone-500">Fill this if you are donating for a business.</p>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="donor-email" className="block text-sm font-semibold text-stone-800">Email address</label>
              <input id="donor-email" type="email" className="input-field mt-1" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              <p className="mt-1 text-xs text-stone-500">We will send confirmation and updates here.</p>
            </div>
            <div>
              <label htmlFor="donor-phone" className="block text-sm font-semibold text-stone-800">Mobile number</label>
              <input id="donor-phone" type="tel" className="input-field mt-1" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              <p className="mt-1 text-xs text-stone-500">NGOs may call this number to arrange pickup.</p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="donor-pw" className="block text-sm font-semibold text-stone-800">Password</label>
              <input id="donor-pw" type="password" className="input-field mt-1" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
              <p className="mt-1 text-xs text-stone-500">Use at least 8 characters with letters and numbers.</p>
            </div>
            <div>
              <label htmlFor="donor-cpw" className="block text-sm font-semibold text-stone-800">Confirm password</label>
              <input id="donor-cpw" type="password" className="input-field mt-1" value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} />
              <p className="mt-1 text-xs text-stone-500">Enter your password again.</p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="donor-address" className="block text-sm font-semibold text-stone-800">Address</label>
              <input id="donor-address" type="text" className="input-field mt-1" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
              <p className="mt-1 text-xs text-stone-500">Add the place where food will be picked up.</p>
            </div>
            <div>
              <label htmlFor="donor-area" className="block text-sm font-semibold text-stone-800">City / Area</label>
              <input id="donor-area" type="text" className="input-field mt-1" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} />
              <p className="mt-1 text-xs text-stone-500">This helps us show your donation to nearby NGOs.</p>
            </div>
          </div>

          <div className="space-y-2.5 pt-2">
            <label className="flex items-start gap-2.5 text-sm text-stone-700 cursor-pointer">
              <input type="checkbox" checked={form.agreeTerms} onChange={(e) => setForm({ ...form, agreeTerms: e.target.checked })} className="mt-1 h-4 w-4 rounded border-stone-300 text-brand-600" />
              <span>I agree to the <Link to="/terms" className="underline text-brand-700">Terms and Conditions</Link> and <Link to="/privacy" className="underline text-brand-700">Privacy Notice</Link>.</span>
            </label>
            <label className="flex items-start gap-2.5 text-sm text-stone-700 cursor-pointer">
              <input type="checkbox" checked={form.agreeFoodSafety} onChange={(e) => setForm({ ...form, agreeFoodSafety: e.target.checked })} className="mt-1 h-4 w-4 rounded border-stone-300 text-brand-600" />
              <span>I understand that I must donate only safe, fresh food.</span>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button type="submit" disabled={submitting} className="btn-primary">{submitting ? 'Please wait a moment…' : 'Create Donor Account'}</button>
            <Link to="/login" className="text-sm font-semibold text-brand-700 hover:underline">Already registered? Log in</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
