import React, { useState } from 'react';
import { ShieldCheck, Users, CheckCircle2, XCircle, AlertTriangle, Key, Trash2, RefreshCw, Sparkles, Building2 } from 'lucide-react';

export default function AdminDashboardPage({ ngos, onUpdateNgoStatus, onWipeDemoData, onResetDemoData, donations }) {
  const [accessCodeInput, setAccessCodeInput] = useState('');
  const [wipeMessage, setWipeMessage] = useState('');
  const [wipeError, setWipeError] = useState('');

  const handleWipe = (e) => {
    e.preventDefault();
    if (accessCodeInput.trim() === 'FB-ADMIN-2026') {
      onWipeDemoData();
      setWipeMessage('All Part E fictional demo listings and accounts have been wiped successfully.');
      setWipeError('');
      setAccessCodeInput('');
    } else {
      setWipeError('Invalid access code. Use the administrator credential FB-ADMIN-2026.');
      setWipeMessage('');
    }
  };

  const handleReset = () => {
    onResetDemoData();
    setWipeMessage('Demo dataset restored to initial Part E seed configuration.');
    setWipeError('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1 rounded bg-amber-100 text-amber-800">
              <ShieldCheck className="w-5 h-5" />
            </span>
            <h1 className="font-display font-extrabold text-3xl text-stone-900 tracking-tight">
              Administrator Operations
            </h1>
          </div>
          <p className="text-sm text-stone-500 mt-1">
            Manage NGO certifications, review food safety audit queues, and control demo database state.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs bg-emerald-100 text-emerald-800 font-bold px-3 py-1.5 rounded-full border border-emerald-300">
            Admin Auth: FB-ADMIN-2026 Active
          </span>
        </div>
      </div>

      {/* Stats summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-sm">
          <span className="text-xs text-stone-500 font-bold uppercase tracking-wider block mb-1">
            Partner NGOs Registered
          </span>
          <div className="font-display font-black text-3xl text-stone-900">{ngos.length}</div>
          <div className="text-xs text-stone-500 mt-1">
            {ngos.filter((n) => n.status === 'Approved').length} Approved · {ngos.filter((n) => n.status === 'Pending').length} Awaiting Approval
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-sm">
          <span className="text-xs text-stone-500 font-bold uppercase tracking-wider block mb-1">
            Active Donations Tracked
          </span>
          <div className="font-display font-black text-3xl text-emerald-700">{donations.length}</div>
          <div className="text-xs text-stone-500 mt-1">
            {donations.filter((d) => d.status === 'Available').length} Available for rescue
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-sm">
          <span className="text-xs text-stone-500 font-bold uppercase tracking-wider block mb-1">
            Platform Security State
          </span>
          <div className="font-display font-black text-3xl text-sky-700">Healthy</div>
          <div className="text-xs text-stone-500 mt-1">Prisma SQLite / Postgres Ready</div>
        </div>
      </div>

      {/* NGO Verification Queue */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-stone-100 flex items-center justify-between">
          <div>
            <h2 className="font-display font-bold text-lg text-stone-900">
              NGO Verification & Accreditation Queue
            </h2>
            <p className="text-xs text-stone-500">
              Review non-profit trust registration numbers and food handling licenses before authorizing claims.
            </p>
          </div>
        </div>

        <div className="divide-y divide-stone-100">
          {ngos.map((ngo) => (
            <div key={ngo.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-stone-50/50 transition-colors">
              <div className="space-y-1">
                <div className="flex items-center gap-2.5">
                  <h3 className="font-display font-bold text-stone-900 text-base">{ngo.name}</h3>
                  <span
                    className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                      ngo.status === 'Approved'
                        ? 'bg-emerald-100 text-emerald-800'
                        : ngo.status === 'Pending'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-purple-100 text-purple-800'
                    }`}
                  >
                    {ngo.status}
                  </span>
                </div>
                <div className="text-xs text-stone-600 flex flex-wrap items-center gap-x-4 gap-y-1">
                  <span>Contact: <strong>{ngo.contactPerson}</strong> ({ngo.email})</span>
                  <span>License: <code className="bg-stone-100 px-1 py-0.5 rounded font-mono">{ngo.licenseNumber}</code></span>
                  <span>Region: {ngo.region}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 shrink-0">
                {ngo.status !== 'Approved' && (
                  <button
                    onClick={() => onUpdateNgoStatus(ngo.id, 'Approved')}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors flex items-center gap-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Approve Trust
                  </button>
                )}

                {ngo.status !== 'More Info' && (
                  <button
                    onClick={() => onUpdateNgoStatus(ngo.id, 'More Info')}
                    className="px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-medium transition-colors"
                  >
                    Request Compliance Info
                  </button>
                )}

                {ngo.status === 'Approved' && (
                  <button
                    onClick={() => onUpdateNgoStatus(ngo.id, 'Pending')}
                    className="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-medium transition-colors"
                  >
                    Revoke License
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Admin Settings & Wipe Demo Data */}
      <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm space-y-4">
        <div>
          <h2 className="font-display font-bold text-lg text-stone-900 flex items-center gap-2">
            <Key className="w-5 h-5 text-amber-600" />
            Database Operations & Demo Cleanup
          </h2>
          <p className="text-xs text-stone-500 mt-1">
            As documented in README.md, fictional demo listings can be wiped before publishing production data using the administrator access code <code className="bg-stone-100 px-1.5 py-0.5 rounded font-mono text-stone-800">FB-ADMIN-2026</code>.
          </p>
        </div>

        {wipeMessage && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{wipeMessage}</span>
          </div>
        )}

        {wipeError && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{wipeError}</span>
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
          <form onSubmit={handleWipe} className="flex-1 flex items-center gap-2 w-full">
            <input
              type="text"
              placeholder="Enter Access Code (e.g. FB-ADMIN-2026)"
              value={accessCodeInput}
              onChange={(e) => setAccessCodeInput(e.target.value)}
              className="flex-1 px-3.5 py-2 rounded-xl border border-stone-200 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs transition-colors flex items-center gap-1.5 shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5" /> Wipe Demo Data
            </button>
          </form>

          <button
            type="button"
            onClick={handleReset}
            className="w-full sm:w-auto px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold text-xs transition-colors flex items-center justify-center gap-1.5 shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Restore Sample Seed Data
          </button>
        </div>
      </div>
    </div>
  );
}
