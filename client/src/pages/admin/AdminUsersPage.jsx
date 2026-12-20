import { useEffect, useState } from 'react';
import { apiRequest } from '../../api/client';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import ConfirmModal from '../../components/ConfirmModal';

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('all');
  const [loading, setLoading] = useState(true);
  const [flash, setFlash] = useState('');
  const [modal, setModal] = useState({ type: '', user: null });

  const load = () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search.trim()) params.set('search', search.trim());
    if (role !== 'all') params.set('role', role);
    apiRequest(`/api/admin/users?${params.toString()}`)
      .then((res) => setUsers(res.users || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [role]);

  const handleStatusChange = async (userId, status) => {
    const res = await apiRequest(`/api/admin/users/${userId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    setModal({ type: '', user: null });
    setFlash(res.message);
    load();
  };

  const handleDelete = async (userId) => {
    const res = await apiRequest(`/api/admin/users/${userId}`, { method: 'DELETE' });
    setModal({ type: '', user: null });
    setFlash(res.message);
    load();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <h1 className="text-3xl font-bold text-stone-900">Users</h1>

      {flash && <div role="status" className="rounded-xl bg-brand-50 border border-brand-200 p-4 text-sm text-brand-800 font-medium">{flash}</div>}

      <div className="card-surface p-4 flex flex-wrap gap-3 items-center">
        <input type="text" placeholder="Search by name, email or area" className="input-field flex-1 min-w-[200px]" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className="input-field w-44" value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="all">All roles</option>
          <option value="donor">Donor</option>
          <option value="ngo">NGO</option>
          <option value="recipient">Recipient</option>
          <option value="admin">Administrator</option>
        </select>
        <button type="button" onClick={load} className="btn-primary py-2.5">Search</button>
      </div>

      {loading ? (
        <p className="text-stone-600">Please wait a moment…</p>
      ) : users.length === 0 ? (
        <EmptyState message="No users match your search. Try different words." />
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-stone-50 border-b border-stone-200 text-stone-600">
              <tr>
                <th className="px-4 py-3 font-semibold">Name</th>
                <th className="px-4 py-3 font-semibold">Role</th>
                <th className="px-4 py-3 font-semibold">Email / Phone</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3 font-medium text-stone-900">
                    {u.ngoProfile?.ngoName || u.fullName}
                    {u.isDemo && <span className="ml-2 text-[10px] font-bold uppercase text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded">DEMO</span>}
                  </td>
                  <td className="px-4 py-3 capitalize text-stone-700">{u.role}</td>
                  <td className="px-4 py-3 text-stone-600">{u.email}<br />{u.phone}</td>
                  <td className="px-4 py-3"><StatusBadge status={u.status} /></td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button type="button" onClick={() => setModal({ type: 'profile', user: u })} className="btn-secondary py-1 px-2.5 text-xs">View Profile</button>
                    {u.role !== 'admin' && (
                      <>
                        {u.status === 'active' ? (
                          <button type="button" onClick={() => setModal({ type: 'suspend', user: u })} className="btn-secondary py-1 px-2.5 text-xs">Suspend Account</button>
                        ) : (
                          <button type="button" onClick={() => handleStatusChange(u.id, 'active')} className="btn-primary py-1 px-2.5 text-xs">Reactivate Account</button>
                        )}
                        <button type="button" onClick={() => setModal({ type: 'delete', user: u })} className="btn-danger py-1 px-2.5 text-xs">Delete Account</button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmModal open={modal.type === 'profile'} title="User Profile" confirmLabel="Close" cancelLabel="Back" onConfirm={() => setModal({ type: '', user: null })} onCancel={() => setModal({ type: '', user: null })}>
        {modal.user && (
          <div className="space-y-2 text-sm text-stone-700">
            <p><strong>Name:</strong> {modal.user.ngoProfile?.ngoName || modal.user.fullName}</p>
            <p><strong>Role:</strong> {modal.user.role}</p>
            <p><strong>Email:</strong> {modal.user.email}</p>
            <p><strong>Phone:</strong> {modal.user.phone}</p>
            <p><strong>Area:</strong> {modal.user.area || '—'}</p>
            <p><strong>Status:</strong> {modal.user.status}</p>
          </div>
        )}
      </ConfirmModal>

      <ConfirmModal
        open={modal.type === 'suspend'}
        title="Suspend Account"
        message="Are you sure you want to suspend this account? The user will not be able to log in."
        confirmLabel="Suspend Account"
        danger
        onConfirm={() => handleStatusChange(modal.user.id, 'paused')}
        onCancel={() => setModal({ type: '', user: null })}
      />

      <ConfirmModal
        open={modal.type === 'delete'}
        title="Delete Account"
        message="This action cannot be undone. Do you want to continue?"
        confirmLabel="Delete Account"
        danger
        onConfirm={() => handleDelete(modal.user.id)}
        onCancel={() => setModal({ type: '', user: null })}
      />
    </div>
  );
}
