import { useState } from 'react';
import { apiRequest } from '../../api/client';
import siteConfig from '../../config/siteConfig';

const SUBJECTS = [
  'General Question',
  'Technical Problem',
  'Report a Food Safety Concern',
  'Partnership Enquiry',
  'Feedback',
];

export default function ContactPage() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    senderRole: 'Donor',
    subject: 'General Question',
    message: '',
  });
  const [status, setStatus] = useState({ type: '', text: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: '', text: '' });
    if (!form.name.trim()) return setStatus({ type: 'error', text: 'Please enter your name.' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      return setStatus({ type: 'error', text: 'Please enter a valid email address.' });
    }
    if (!form.message.trim()) return setStatus({ type: 'error', text: 'Please write your message.' });

    setSubmitting(true);
    try {
      const res = await apiRequest('/api/public/contact', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      setStatus({ type: 'success', text: res.message });
      setForm({ name: '', email: '', phone: '', senderRole: 'Donor', subject: 'General Question', message: '' });
    } catch (err) {
      setStatus({ type: 'error', text: err.message || 'We could not send your message. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl sm:text-4xl font-bold text-stone-900">We Are Here to Help</h1>
      <p className="mt-3 text-lg text-stone-700">
        Have a question, idea or problem? Write to us and we will reply as soon as we can.
      </p>

      <div className="mt-8 grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-6">
          <div className="card-surface p-6 space-y-3 text-sm text-stone-700">
            <h2 className="text-lg font-bold text-stone-900">Contact Details</h2>
            <p><strong>Email:</strong> {siteConfig.supportEmail}</p>
            <p><strong>Phone:</strong> {siteConfig.phoneNumber}</p>
            <p><strong>Address:</strong> {siteConfig.officeAddress}</p>
            <p><strong>Working hours:</strong> {siteConfig.workingHours}</p>
          </div>

          <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-900">
            <h3 className="font-bold font-sans">Urgent Note</h3>
            <p className="mt-1 leading-relaxed">
              FoodBridge is not an emergency service. If someone is in danger or needs urgent medical help, please contact local emergency services.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="lg:col-span-7 card-surface p-6 sm:p-8 space-y-5" noValidate>
          {status.text && (
            <div
              role="alert"
              className={`rounded-xl p-4 text-sm font-medium ${
                status.type === 'success'
                  ? 'bg-brand-50 text-brand-800 border border-brand-200'
                  : 'bg-red-50 text-red-800 border border-red-200'
              }`}
            >
              {status.text}
            </div>
          )}

          <div>
            <label htmlFor="contact-name" className="block text-sm font-semibold text-stone-800">Your name</label>
            <input id="contact-name" type="text" className="input-field mt-1" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <p className="mt-1 text-xs text-stone-500">Enter your full name.</p>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="contact-email" className="block text-sm font-semibold text-stone-800">Email address</label>
              <input id="contact-email" type="email" className="input-field mt-1" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              <p className="mt-1 text-xs text-stone-500">We will reply to this address.</p>
            </div>
            <div>
              <label htmlFor="contact-phone" className="block text-sm font-semibold text-stone-800">Phone (optional)</label>
              <input id="contact-phone" type="tel" className="input-field mt-1" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              <p className="mt-1 text-xs text-stone-500">Add this if you prefer a call.</p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="contact-role" className="block text-sm font-semibold text-stone-800">I am a</label>
              <select id="contact-role" className="input-field mt-1" value={form.senderRole} onChange={(e) => setForm({ ...form, senderRole: e.target.value })}>
                <option value="Donor">Donor</option>
                <option value="NGO">NGO</option>
                <option value="Recipient">Recipient</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label htmlFor="contact-subject" className="block text-sm font-semibold text-stone-800">Subject</label>
              <select id="contact-subject" className="input-field mt-1" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })}>
                {SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="contact-message" className="block text-sm font-semibold text-stone-800">Message</label>
            <textarea id="contact-message" rows={4} className="input-field mt-1" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
            <p className="mt-1 text-xs text-stone-500">Please describe your question or problem clearly.</p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? 'Please wait a moment…' : 'Send Message'}
            </button>
            <button
              type="button"
              onClick={() => {
                setForm({ name: '', email: '', phone: '', senderRole: 'Donor', subject: 'General Question', message: '' });
                setStatus({ type: '', text: '' });
              }}
              className="btn-secondary"
            >
              Clear Form
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
