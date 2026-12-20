import React from 'react';
import { X, CheckCircle2, Shield, User, Building, HeartHandshake, Key } from 'lucide-react';
import { DEMO_USERS } from '../data/initialData';

export default function DemoUserSwitcher({ isOpen, onClose, currentUser, onSelectUser }) {
  if (!isOpen) return null;

  const getRoleIcon = (role) => {
    switch (role) {
      case 'admin':
        return Shield;
      case 'donor':
        return User;
      case 'ngo':
        return Building;
      case 'recipient':
        return HeartHandshake;
      default:
        return User;
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 border border-stone-100 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between pb-4 border-b border-stone-200">
          <div>
            <h3 className="font-display font-bold text-lg text-stone-900">Switch Demo Role</h3>
            <p className="text-xs text-stone-500">
              Select any pre-configured persona from Part E demo credentials
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-4 space-y-2.5 max-h-[60vh] overflow-y-auto pr-1">
          {DEMO_USERS.map((user) => {
            const Icon = getRoleIcon(user.role);
            const isSelected = currentUser.id === user.id;

            return (
              <button
                key={user.id}
                onClick={() => {
                  onSelectUser(user);
                  onClose();
                }}
                className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start justify-between gap-3 ${
                  isSelected
                    ? 'border-emerald-500 bg-emerald-50/70 shadow-sm'
                    : 'border-stone-200 hover:border-emerald-300 hover:bg-stone-50'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center mt-0.5 ${
                      user.role === 'admin'
                        ? 'bg-amber-100 text-amber-800'
                        : user.role === 'ngo'
                        ? 'bg-sky-100 text-sky-800'
                        : user.role === 'donor'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-stone-900 text-sm">{user.name}</span>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                          user.role === 'admin'
                            ? 'bg-amber-100 text-amber-800'
                            : user.role === 'ngo'
                            ? 'bg-sky-100 text-sky-800'
                            : user.role === 'donor'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {user.role}
                      </span>
                      {user.status && (
                        <span
                          className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${
                            user.status === 'Approved'
                              ? 'bg-emerald-100 text-emerald-800'
                              : user.status === 'Pending'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-purple-100 text-purple-800'
                          }`}
                        >
                          {user.status}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-stone-600 mt-0.5">{user.organization}</p>
                    <p className="text-[11px] text-stone-400 font-mono mt-0.5">{user.email}</p>
                    {user.accessCode && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono text-amber-800 bg-amber-50 px-1.5 py-0.5 rounded mt-1 border border-amber-200">
                        <Key className="w-3 h-3" /> Code: {user.accessCode}
                      </span>
                    )}
                  </div>
                </div>

                {isSelected && (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-1" />
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-5 pt-3 border-t border-stone-200 text-center">
          <p className="text-xs text-stone-500">
            Password for all demo accounts: <code className="bg-stone-100 px-1.5 py-0.5 rounded text-stone-800 font-mono">Demo1234</code> (Admin: <code className="bg-stone-100 px-1.5 py-0.5 rounded text-stone-800 font-mono">Admin1234</code>)
          </p>
        </div>
      </div>
    </div>
  );
}
