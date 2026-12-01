import React, { useState } from 'react';
import { Users, Shield, Lock, Unlock, Search, Filter, Edit, CheckCircle2 } from 'lucide-react';
import { toast } from 'react-hot-toast';
import type { UserRole } from '../../types';

interface AccountUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: 'active' | 'pending' | 'locked' | 'suspended';
  lastLogin: string;
}

export const RBACManagement: React.FC = () => {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');

  const [users, setUsers] = useState<AccountUser[]>([
    { id: 'u-1', name: 'Abu Zafor', email: 'abu.zafor@diu.edu.bd', role: 'student', status: 'active', lastLogin: 'Today, 10:14 AM' },
    { id: 'u-2', name: 'Anamul Haque', email: 'anamul.haque@diu.edu.bd', role: 'student', status: 'active', lastLogin: 'Yesterday' },
    { id: 'u-3', name: 'Md. Shohel Arman', email: 'shohel.arman@diu.edu.bd', role: 'faculty', status: 'active', lastLogin: 'Today, 09:30 AM' },
    { id: 'u-4', name: 'Dr. Tanvir Ahmed', email: 'tanvir.ahmed@diu.edu.bd', role: 'faculty', status: 'active', lastLogin: 'Nov 09, 2026' },
    { id: 'u-5', name: 'Prof. Md. Rafiqul Islam', email: 'rafiqul.islam@diu.edu.bd', role: 'faculty', status: 'active', lastLogin: 'Nov 08, 2026' },
    { id: 'u-6', name: 'Engr. Sakib Al Hasan', email: 'sakib@techbridge.io', role: 'mentor', status: 'active', lastLogin: 'Nov 07, 2026' },
    { id: 'u-7', name: 'Prof. Dr. Syed Akhter Hossain', email: 'coord@diu.edu.bd', role: 'coordinator', status: 'active', lastLogin: 'Today, 08:00 AM' },
    { id: 'u-8', name: 'System Administrator', email: 'admin@diu.edu.bd', role: 'admin', status: 'active', lastLogin: 'Active Now' },
    { id: 'u-9', name: 'DIU Quality Assurance Cell', email: 'qa@diu.edu.bd', role: 'auditor', status: 'active', lastLogin: 'Nov 10, 2026' },
    { id: 'u-10', name: 'Suspended Account Example', email: 'spam.user@diu.edu.bd', role: 'student', status: 'suspended', lastLogin: 'Oct 14, 2026' },
  ]);

  const toggleLock = (id: string) => {
    setUsers(
      users.map((u) => {
        if (u.id !== id) return u;
        const newStatus = u.status === 'locked' ? 'active' : 'locked';
        toast.success(`Account for ${u.name} is now ${newStatus.toUpperCase()}.`);
        return { ...u, status: newStatus };
      })
    );
  };

  const handleRoleChange = (id: string, newRole: UserRole) => {
    setUsers(users.map((u) => (u.id === id ? { ...u, role: newRole } : u)));
    toast.success('User role permission updated.');
  };

  const filtered = users.filter((u) => {
    if (roleFilter !== 'ALL' && u.role !== roleFilter) return false;
    if (search && !u.name.toLowerCase().includes(search.toLowerCase()) && !u.email.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="max-w-6xl mx-auto w-full space-y-6 pb-12">
      <div>
        <h1 className="text-xl font-bold text-[#0F172A] flex items-center gap-2">
          <Shield className="text-[#2563EB]" size={22} />
          Role-Based Access Control (RBAC) & Accounts
        </h1>
        <p className="text-xs text-[#64748B] mt-0.5">
          Manage user identity privileges across the 6 institutional platform roles
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="card p-4 flex flex-wrap items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-2 flex-1 max-w-md">
          <Search size={14} className="text-[#64748B]" />
          <input
            type="text"
            placeholder="Search by name, institutional email, or ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input text-xs py-1.5"
          />
        </div>

        <div className="flex items-center gap-3">
          <span className="font-semibold text-[#0F172A]">Filter Role:</span>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="input text-xs py-1.5 w-44"
          >
            <option value="ALL">All Roles ({users.length})</option>
            <option value="student">Student</option>
            <option value="faculty">Faculty</option>
            <option value="mentor">Industry Mentor</option>
            <option value="coordinator">Coordinator</option>
            <option value="admin">Administrator</option>
            <option value="auditor">Auditor</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="card overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] font-semibold">
              <th className="p-4">User</th>
              <th className="p-4">Assigned Role</th>
              <th className="p-4">Account Status</th>
              <th className="p-4">Last Activity</th>
              <th className="p-4 text-right">Administrative Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {filtered.map((u) => (
              <tr key={u.id} className="hover:bg-[#F8FAFC] transition-colors">
                <td className="p-4">
                  <span className="font-semibold text-[#0F172A] block">{u.name}</span>
                  <span className="font-mono text-[11px] text-[#64748B]">{u.email}</span>
                </td>

                <td className="p-4">
                  <select
                    value={u.role}
                    onChange={(e) => handleRoleChange(u.id, e.target.value as UserRole)}
                    className="input text-xs py-1 font-medium capitalize"
                  >
                    <option value="student">Student</option>
                    <option value="faculty">Faculty</option>
                    <option value="mentor">Industry Mentor</option>
                    <option value="coordinator">Coordinator</option>
                    <option value="admin">Administrator</option>
                    <option value="auditor">Auditor</option>
                  </select>
                </td>

                <td className="p-4">
                  <span
                    className={
                      u.status === 'active'
                        ? 'status-badge-available capitalize'
                        : u.status === 'locked'
                        ? 'status-badge-warning capitalize'
                        : 'status-badge-danger capitalize'
                    }
                  >
                    {u.status}
                  </span>
                </td>

                <td className="p-4 text-[#64748B] font-mono">{u.lastLogin}</td>

                <td className="p-4 text-right space-x-2">
                  <button
                    onClick={() => toggleLock(u.id)}
                    className={
                      u.status === 'locked'
                        ? 'btn-primary text-xs px-3 py-1.5'
                        : 'btn-secondary text-xs px-3 py-1.5'
                    }
                  >
                    {u.status === 'locked' ? (
                      <>
                        <Unlock size={12} /> Unlock
                      </>
                    ) : (
                      <>
                        <Lock size={12} /> Lock
                      </>
                    )}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default RBACManagement;

