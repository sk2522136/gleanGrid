import { useEffect, useState } from 'react';
import { LayoutGrid, Users, ShieldPlus, Activity, Boxes, UserCheck } from 'lucide-react';
import DashboardShell from '../components/dashboard/DashboardShell';
import StatCard from '../components/dashboard/StatCard';
import axiosClient from '../api/axiosClient';

const items = [
  { icon: LayoutGrid, label: 'Global canopy', id: 'canopy' },
  { icon: ShieldPlus, label: 'Verifiers', id: 'verifiers' },
  { icon: Users, label: 'Users', id: 'users' },
  { icon: Activity, label: 'Activity', id: 'activity' },
];

export default function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [activity, setActivity] = useState({ recentOrders: [], recentMovements: [] });
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [msg, setMsg] = useState('');

  const loadData = async () => {
    try {
      const [uRes, aRes] = await Promise.all([
        axiosClient.get('/admin/users'),
        axiosClient.get('/admin/activity'),
      ]);
      setUsers(uRes.data.users || []);
      setActivity(aRes.data);
    } catch {}
  };

  useEffect(() => {
    loadData();
  }, []);

  const createVerifier = async (e) => {
    e.preventDefault();
    setMsg('');
    try {
      await axiosClient.post('/admin/verifiers', form);
      setMsg(`Verifier ${form.email} created!`);
      setForm({ name: '', email: '', password: '' });
      loadData();
    } catch (err) {
      setMsg(err.response?.data?.error || 'Could not create verifier');
    }
  };

  const verifiers = users.filter((u) => u.role === 'VERIFIER');
  const approvedVendors = users.filter(
    (u) => u.role === 'VENDOR' && u.vendorProfile?.verificationStatus === 'APPROVED'
  );
  const roleCounts = [
    ['Buyers', users.filter((u) => u.role === 'BUYER').length],
    ['Vendors', users.filter((u) => u.role === 'VENDOR').length],
    ['Verifiers', verifiers.length],
    ['Admins', users.filter((u) => u.role === 'ADMIN').length],
  ];
  const maxRole = Math.max(1, ...roleCounts.map(([, n]) => n));

  return (
    <DashboardShell role="admin" title="Global canopy" subtitle="Marketplace users, verifier accounts and activity." items={items}>
      {msg && <div className="mb-4 rounded-2xl bg-[#86EF21]/30 px-4 py-3 text-sm font-medium text-[#141B12]">{msg}</div>}

      <section id="canopy" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard dark icon={UserCheck} label="Registered users" value={users.length} note="Across all 4 roles" />
        <StatCard icon={Boxes} label="Approved vendors" value={approvedVendors.length} note="Verified farms" />
        <StatCard icon={ShieldPlus} label="Verifiers" value={verifiers.length} note="Created by admin" />
        <StatCard icon={Activity} label="Recent orders" value={activity.recentOrders.length} note="Live system count" />
      </section>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <section id="verifiers" className="rounded-3xl bg-white p-6 plate">
          <h2 className="text-xl font-semibold">Create verifier account</h2>
          <form onSubmit={createVerifier} className="mt-4 space-y-2.5">
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Verifier name"
              className="w-full rounded-full border border-slate-200 bg-[#F7F9F2] px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-[#86EF21]"
            />
            <input
              required
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="verifier@gleangrid.com"
              className="w-full rounded-full border border-slate-200 bg-[#F7F9F2] px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-[#86EF21]"
            />
            <input
              required
              type="password"
              minLength={6}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Temporary password"
              className="w-full rounded-full border border-slate-200 bg-[#F7F9F2] px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-[#86EF21]"
            />
            <button className="rounded-full bg-[#141B12] px-5 py-2 text-sm text-white">Create verifier</button>
          </form>

          <ul className="mt-5 divide-y divide-slate-200">
            {verifiers.map((v) => (
              <li key={v.id} className="flex justify-between py-2.5 text-sm">
                <span>{v.name} ({v.email})</span>
                <span className="font-data text-xs text-slate-500">Verifier</span>
              </li>
            ))}
          </ul>
        </section>

        <section id="users" className="rounded-3xl bg-white p-6 plate">
          <h2 className="text-xl font-semibold">Users by role</h2>
          <ul className="mt-4 space-y-4">
            {roleCounts.map(([l, n]) => (
              <li key={l}>
                <div className="flex justify-between text-sm">
                  <span>{l}</span>
                  <span className="font-data">{n}</span>
                </div>
                <div className="mt-1 h-2 rounded-full bg-[#EEF2E6]">
                  <div className="h-2 rounded-full bg-[#5fc40f]" style={{ width: `${(n / maxRole) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section id="activity" className="mt-6 rounded-3xl bg-white p-6 plate">
        <h2 className="text-xl font-semibold">Recent inventory movements</h2>
        <ul className="mt-3 space-y-3 text-sm">
          {activity.recentMovements.length === 0 ? (
            <li className="text-slate-500">No inventory movements recorded yet.</li>
          ) : (
            activity.recentMovements.map((m) => (
              <li key={m.id} className="flex items-center gap-3">
                <span className="h-2 w-2 rounded-full bg-[#86EF21]" />
                <span>
                  <strong className="font-data">{m.movementType}</strong> {m.quantity} of {m.listing?.produceType} — {m.reason} ({m.user?.name})
                </span>
              </li>
            ))
          )}
        </ul>
      </section>
    </DashboardShell>
  );
}