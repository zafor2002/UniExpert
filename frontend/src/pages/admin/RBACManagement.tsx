import { useState } from 'react';
import { toast } from 'react-hot-toast';
import PageHeader from '../../components/shared/PageHeader';
import LoadState from '../../components/shared/LoadState';
import { useApp } from '../../context/AppContext';
import { api, errorText } from '../../api/client';
import { useLoad } from '../../lib/useLoad';

interface Account {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  is_active: boolean;
}

const ROLES = ['student', 'faculty', 'mentor', 'coordinator', 'admin', 'auditor'];

export default function RBACManagement() {
  const { currentUser } = useApp();
  const users = useLoad<Account[]>(() => api.getUsers());
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');

  const update = async (u: Account, changes: { role?: string; is_active?: boolean }) => {
    try {
      await api.updateUser(u.id, changes);
      await users.reload();
      toast.success(`${u.name} updated`);
    } catch (e) {
      toast.error(errorText(e));
    }
  };

  const rows = (users.data ?? []).filter(
    (u) => (!role || u.role === role) && `${u.name} ${u.email}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto w-full space-y-5 pb-12">
      <PageHeader title="Users & Roles" description="Change a role or switch an account off. Every change is recorded." />
      <div className="flex flex-wrap gap-3">
        <input className="input max-w-xs" placeholder="Search name or email" aria-label="Search" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className="input !w-auto" aria-label="Filter by role" value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="">All roles</option>
          {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
        </select>
      </div>
      <LoadState loading={users.loading} error={users.error} onRetry={users.reload} />
      {users.data && (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8FAFC] text-[#64748B]">
              <tr><th className="px-4 py-3">Name</th><th className="px-4 py-3">Email</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Account</th></tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {rows.map((u) => {
                const self = u.id === currentUser?.id;
                return (
                  <tr key={u.id}>
                    <td className="px-4 py-2.5 font-medium whitespace-nowrap">{u.name}{self && ' (you)'}</td>
                    <td className="px-4 py-2.5 text-[#64748B]">{u.email}</td>
                    <td className="px-4 py-2.5">
                      <select className="input !w-auto !py-1 text-xs" aria-label={`Role of ${u.name}`} disabled={self} value={u.role} onChange={(e) => update(u, { role: e.target.value })}>
                        {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                      </select>
                    </td>
                    <td className="px-4 py-2.5">
                      <button type="button" disabled={self} onClick={() => update(u, { is_active: !u.is_active })} className={u.is_active ? 'status-badge-available' : 'status-badge-danger'}>
                        {u.is_active ? 'Active' : 'Disabled'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
