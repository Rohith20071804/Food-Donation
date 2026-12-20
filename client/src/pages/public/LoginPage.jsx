import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { apiRequest } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import MotionBackdropSlideshow from '../../components/MotionBackdropSlideshow';

const ROLE_HOME = {
  donor: '/donor/dashboard',
  ngo: '/ngo/dashboard',
  recipient: '/recipient/dashboard',
  admin: '/admin/overview',
};

export default function LoginPage() {
  const [searchParams] = useSearchParams();
  const initialRole = ['donor', 'ngo', 'recipient', 'admin'].includes(searchParams.get('role'))
    ? searchParams.get('role')
    : 'donor';

  const { login } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState(initialRole);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [adminCode, setAdminCode] = useState('');
  const [keepLoggedIn, setKeepLoggedIn] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotMsg, setForgotMsg] = useState({ type: '', text: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!email.trim()) return setError('Please enter your email address.');
    if (!password) return setError('Please enter your password.');
    if (role === 'admin' && !adminCode.trim()) {
      return setError('Please enter the administrator access code.');
    }

    setSubmitting(true);
    try {
      const res = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ role, email, password, adminCode, keepLoggedIn }),
      });
      setSuccess(res.message);
      login(res.token, res.user, keepLoggedIn);
      navigate(ROLE_HOME[res.user.role] || '/');
    } catch (err) {
      setError(err.message || 'Email or password is incorrect. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgot = async (e) => {
    e.preventDefault();
    setForgotMsg({ type: '', text: '' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(forgotEmail.trim())) {
      return setForgotMsg({ type: 'error', text: 'Please enter a valid email address.' });
    }
    try {
      const res = await apiRequest('/api/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email: forgotEmail }),
      });
      setForgotMsg({ type: 'success', text: res.message });
    } catch (err) {
      setForgotMsg({ type: 'error', text: err.message });
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-4rem)] overflow-hidden flex items-center justify-center px-4 py-12">
      <MotionBackdropSlideshow
        images={[
          { src: '/images/login-earth.jpg', alt: 'Warm earth harvest table' },
          { src: '/images/auth-bg.jpg', alt: 'Twilight pedestrian bridge over calm water' },
        ]}
        intervalMs={6500}
        overlayClassName="bg-[#15120f]/82"
      />
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        className="relative z-10 w-full max-w-4xl"
      >
      <div className="card-surface overflow-hidden grid md:grid-cols-12">
        <div className="relative md:col-span-5 min-h-[240px] md:min-h-full overflow-hidden">
          <img
            src="/images/login-earth.jpg"
            alt="Fresh artisan bread and harvest vegetables on a community table"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#15120f]/95 via-[#15120f]/45 to-transparent" />
          <div className="relative z-10 h-full p-6 sm:p-8 flex flex-col justify-end">
            <span className="inline-flex w-fit items-center rounded-full bg-[#d97742]/25 border border-[#d97742]/50 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#f8d8c0] mb-3">
              FoodBridge Community
            </span>
            <h2 className="font-display text-2xl font-bold text-[#faf5ef] leading-snug">
              Bridging surplus food with people who need it.
            </h2>
            <p className="mt-2 text-xs text-[#e6ddd1] leading-relaxed">
              Log in to list donations, coordinate NGO pickups, or track food support in real time.
            </p>
          </div>
        </div>
        <div className="md:col-span-7 p-6 sm:p-8">
        <h1 className="text-3xl font-bold text-stone-900">Welcome Back</h1>
        <p className="mt-2 text-sm text-stone-600">
          Log in to manage your donations, requests or account.
        </p>

        {!forgotOpen ? (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            {error && (
              <div role="alert" className="rounded-xl bg-red-50 border border-red-200 p-3.5 text-sm text-red-800">
                {error}
              </div>
            )}
            {success && (
              <div role="status" className="rounded-xl bg-brand-50 border border-brand-200 p-3.5 text-sm text-brand-800">
                {success}
              </div>
            )}

            <div>
              <label htmlFor="login-role" className="block text-sm font-semibold text-stone-800">I am a</label>
              <select id="login-role" className="input-field mt-1" value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="donor">Donor</option>
                <option value="ngo">NGO</option>
                <option value="recipient">Recipient</option>
                <option value="admin">Administrator</option>
              </select>
            </div>

            <div>
              <label htmlFor="login-email" className="block text-sm font-semibold text-stone-800">Email address</label>
              <input id="login-email" type="email" autoComplete="email" placeholder="Enter the email you registered with." className="input-field mt-1" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>

            <div>
              <label htmlFor="login-password" className="block text-sm font-semibold text-stone-800">Password</label>
              <input id="login-password" type="password" autoComplete="current-password" placeholder="Enter your password." className="input-field mt-1" value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>

            {role === 'admin' && (
              <div>
                <label htmlFor="login-admin-code" className="block text-sm font-semibold text-stone-800">Administrator Access Code</label>
                <input id="login-admin-code" type="password" autoComplete="off" placeholder="Enter the unique administrator access code." className="input-field mt-1" value={adminCode} onChange={(e) => setAdminCode(e.target.value)} />
                <p className="mt-1 text-xs text-stone-500">Required only for administrators.</p>
              </div>
            )}

            <div className="flex items-center justify-between gap-2">
              <label className="inline-flex items-center gap-2 text-sm text-stone-700 cursor-pointer">
                <input type="checkbox" checked={keepLoggedIn} onChange={(e) => setKeepLoggedIn(e.target.checked)} className="h-4 w-4 rounded border-stone-300 text-brand-600 focus:ring-brand-500" />
                Keep me logged in on this device.
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button type="submit" disabled={submitting} className="btn-primary flex-1">
                {submitting ? 'Please wait a moment…' : 'Log In'}
              </button>
              <button type="button" onClick={() => setForgotOpen(true)} className="text-sm font-semibold text-brand-700 hover:text-brand-800">
                Forgot password?
              </button>
            </div>

            <div className="pt-3 border-t border-stone-200 space-y-2">
              <div className="text-xs font-semibold text-stone-500">Quick Demo Fill:</div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { label: 'Donor', r: 'donor', e: 'sample.donor1@example.com', p: 'Demo1234', c: '' },
                  { label: 'NGO', r: 'ngo', e: 'sample.ngo1@example.com', p: 'Demo1234', c: '' },
                  { label: 'Recipient', r: 'recipient', e: 'asha.k@example.com', p: 'Demo1234', c: '' },
                  { label: 'Admin', r: 'admin', e: 'admin@foodbridge.demo', p: 'Admin1234', c: 'FB-ADMIN-2026' },
                ].map((d) => (
                  <button
                    key={d.label}
                    type="button"
                    onClick={() => {
                      setRole(d.r);
                      setEmail(d.e);
                      setPassword(d.p);
                      setAdminCode(d.c);
                      setError('');
                    }}
                    className="rounded-lg border border-stone-300 bg-stone-50 hover:bg-stone-100 px-2.5 py-1.5 text-xs font-semibold text-stone-800 cursor-pointer"
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>
          </form>
        ) : (
          <form onSubmit={handleForgot} className="mt-6 space-y-4" noValidate>
            <p className="text-sm text-stone-700">Enter your email and we will send you a link to reset your password.</p>
            {forgotMsg.text && (
              <div role="alert" className={`rounded-xl p-3.5 text-sm ${forgotMsg.type === 'success' ? 'bg-brand-50 text-brand-800 border border-brand-200' : 'bg-red-50 text-red-800 border border-red-200'}`}>
                {forgotMsg.text}
              </div>
            )}
            <div>
              <label htmlFor="forgot-email" className="block text-sm font-semibold text-stone-800">Email address</label>
              <input id="forgot-email" type="email" className="input-field mt-1" value={forgotEmail} onChange={(e) => setForgotEmail(e.target.value)} />
            </div>
            <div className="flex gap-3">
              <button type="submit" className="btn-primary flex-1">Send Reset Link</button>
              <button type="button" onClick={() => { setForgotOpen(false); setForgotMsg({ type: '', text: '' }); }} className="btn-secondary">Back</button>
            </div>
          </form>
        )}

        <div className="mt-6 pt-5 border-t border-stone-200 text-sm text-stone-600">
          New here? Create an account:{' '}
          <Link to="/register/donor" className="font-semibold text-brand-700 hover:underline">Donor</Link>
          {' | '}
          <Link to="/register/ngo" className="font-semibold text-brand-700 hover:underline">NGO</Link>
          {' | '}
          <Link to="/register/recipient" className="font-semibold text-brand-700 hover:underline">Recipient</Link>
        </div>
        </div>
      </div>
      </motion.div>
    </div>
  );
}
