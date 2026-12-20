import { useEffect, useState } from 'react';
import { apiRequest } from '../../api/client';
import EmptyState from '../../components/EmptyState';

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState([]);
  const [emails, setEmails] = useState([]);
  const [tab, setTab] = useState('contact');

  useEffect(() => {
    apiRequest('/api/admin/messages').then((res) => setMessages(res.messages || []));
    apiRequest('/api/admin/outbox').then((res) => setEmails(res.emails || []));
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold text-stone-900">Messages &amp; Email Outbox</h1>
        <div className="flex gap-2">
          <button type="button" onClick={() => setTab('contact')} className={tab === 'contact' ? 'btn-primary py-2' : 'btn-secondary py-2'}>
            Contact Messages ({messages.length})
          </button>
          <button type="button" onClick={() => setTab('outbox')} className={tab === 'outbox' ? 'btn-primary py-2' : 'btn-secondary py-2'}>
            Mock Email Outbox ({emails.length})
          </button>
        </div>
      </div>

      {tab === 'contact' ? (
        messages.length === 0 ? (
          <EmptyState message="No contact messages yet." />
        ) : (
          <div className="space-y-4">
            {messages.map((m) => (
              <div key={m.id} className="card-surface p-5 space-y-1.5 text-sm">
                <div className="flex justify-between">
                  <span className="font-bold text-stone-900">{m.subject}</span>
                  <span className="text-xs text-stone-500">{new Date(m.createdAt).toLocaleString('en-IN')}</span>
                </div>
                <p className="text-stone-600">{m.name} ({m.senderRole}) • {m.email} {m.phone ? `• ${m.phone}` : ''}</p>
                <p className="text-stone-800 pt-1">{m.message}</p>
              </div>
            ))}
          </div>
        )
      ) : emails.length === 0 ? (
        <EmptyState message="No emails in the mock outbox yet." />
      ) : (
        <div className="space-y-4">
          {emails.map((e) => (
            <div key={e.id} className="card-surface p-5 space-y-1.5 text-sm">
              <div className="flex justify-between">
                <span className="font-bold text-stone-900">{e.subject}</span>
                <span className="text-xs text-stone-500">{new Date(e.createdAt).toLocaleString('en-IN')}</span>
              </div>
              <p className="text-xs text-stone-500">To: {e.toEmail} • Template: {e.templateKey}</p>
              <pre className="mt-2 whitespace-pre-wrap font-sans text-stone-700 bg-stone-50 p-3 rounded-xl">{e.body}</pre>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
