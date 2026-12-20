import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export default function RecipientRegisterPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    email: '',
    area: '',
    defaultPeopleCount: 1,
    foodPreference: '',
    specialNeeds: '',
    password: '',
    confirmPassword: '',
    agreeTerms: false,
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.fullName.trim()) return setError('Please enter your name.');
    if (!form.phone.trim() || form.phone.replace(/\D/g, '').length < 7) {
      return setError('Please enter a mobile number so we can reach you.');
    }
    if (!form.area.trim()) return setError('Please enter your address or area.');
    if (!form.defaultPeopleCount || Number(form.defaultPeopleCount) < 1) {
      return setError('Please enter the number of people.');
    }
    if (form.password.length < 8) return setError('Your password must have at least 8 characters.');
    if (!/[a-zA-Z]/.test(form.password) || !/[0-9]/.test(form.password)) {
      return setError('Use at least 8 characters with letters and numbers.');
    }
    if (form.password !== form.confirmPassword) return setError('Passwords do not match. Please try again.');
    if (!form.agreeTerms) return setError('Please accept the Terms and Conditions to continue.');

    setSubmitting(true);
    try {
      const res = await apiRequest('/api/auth/register/recipient', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      login(res.token, res.user, false);
      navigate('/recipient/dashboard', { state: { flash: res.message } });
    } catch (err) {
      setError(err.message || 'Please try again. If the problem continues, contact us.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="card-surface p-6 sm:p-8">
        <h1 className="text-3xl font-bold text-stone-900">Request Food Support</h1>
        <p className="mt-2 text-stone-600">
          If you or your family need food, you are welcome here. Share a few details so nearby NGOs can help. Your information is kept private.
        </p>

        <div className="mt-4 rounded-xl bg-brand-50 border border-brand-200 p-4 text-sm text-brand-900">
          You do not need to explain your situation in detail. We only ask for what we need to help you.
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
          {error && <div role="alert" className="rounded-xl bg-red-50 border border-red-200 p-3.5 text-sm text-red-800">{error}</div>}

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="rec-name" className="block text-sm font-semibold text-stone-800">Full name</label>
              <input id="rec-name" type="text" className="input-field mt-1" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
              <p className="mt-1 text-xs text-stone-500">Enter your name or the name of the person we should contact.</p>
            </div>
            <div>
              <label htmlFor="rec-phone" className="block text-sm font-semibold text-stone-800">Mobile number</label>
              <input id="rec-phone" type="tel" className="input-field mt-1" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              <p className="mt-1 text-xs text-stone-500">An NGO may call you to arrange food delivery or pickup.</p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="rec-email" className="block text-sm font-semibold text-stone-800">Email address (optional)</label>
              <input id="rec-email" type="email" className="input-field mt-1" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              <p className="mt-1 text-xs text-stone-500">Add this if you would like updates by email.</p>
            </div>
            <div>
              <label htmlFor="rec-people" className="block text-sm font-semibold text-stone-800">Number of people to be fed</label>
              <input id="rec-people" type="number" min="1" className="input-field mt-1" value={form.defaultPeopleCount} onChange={(e) => setForm({ ...form, defaultPeopleCount: e.target.value })} />
              <p className="mt-1 text-xs text-stone-500">Enter how many people need food.</p>
            </div>
          </div>

          <div>
            <label htmlFor="rec-area" className="block text-sm font-semibold text-stone-800">Address or area</label>
            <input id="rec-area" type="text" className="input-field mt-1" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} />
            <p className="mt-1 text-xs text-stone-500">Tell us where you are so we can find nearby help.</p>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="rec-pref" className="block text-sm font-semibold text-stone-800">Food preference (optional)</label>
              <input id="rec-pref" type="text" className="input-field mt-1" value={form.foodPreference} onChange={(e) => setForm({ ...form, foodPreference: e.target.value })} />
              <p className="mt-1 text-xs text-stone-500">For example: vegetarian, no pork, no beef.</p>
            </div>
            <div>
              <label htmlFor="rec-needs" className="block text-sm font-semibold text-stone-800">Special needs (optional)</label>
              <input id="rec-needs" type="text" className="input-field mt-1" value={form.specialNeeds} onChange={(e) => setForm({ ...form, specialNeeds: e.target.value })} />
              <p className="mt-1 text-xs text-stone-500">For example: elderly, children, medical diet.</p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="rec-pw" className="block text-sm font-semibold text-stone-800">Password</label>
              <input id="rec-pw" type="password" className="input-field mt-1" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
              <p className="mt-1 text-xs text-stone-500">Use at least 8 characters with letters and numbers.</p>
            </div>
            <div>
              <label htmlFor="rec-cpw" className="block text-sm font-semibold text-stone-800">Confirm password</label>
              <input id="rec-cpw" type="password" className="input-field mt-1" value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} />
            </div>
          </div>

          <label className="flex items-start gap-2.5 text-sm text-stone-700 cursor-pointer">
            <input type="checkbox" checked={form.agreeTerms} onChange={(e) => setForm({ ...form, agreeTerms: e.target.checked })} className="mt-1 h-4 w-4 rounded border-stone-300 text-brand-600" />
            <span>I agree to the <Link to="/terms" className="underline text-brand-700">Terms and Conditions</Link> and <Link to="/privacy" className="underline text-brand-700">Privacy Notice</Link>.</span>
          </label>

          <p className="text-sm font-medium text-stone-700">Note: FoodBridge does not charge anything to people who request food.</p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button type="submit" disabled={submitting} className="btn-primary">{submitting ? 'Please wait a moment…' : 'Create My Account'}</button>
            <Link to="/login" className="text-sm font-semibold text-brand-700 hover:underline">Already registered? Log in</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
