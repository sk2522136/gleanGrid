import { useEffect, useState } from 'react';
import { LayoutGrid, Users, ShieldPlus, Activity, Boxes, UserCheck, Plus, X } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import DashboardShell from '../components/dashboard/DashboardShell';
import StatCard from '../components/dashboard/StatCard';
import axiosClient from '../api/axiosClient';

const items = [
  { icon: LayoutGrid, label: 'Overview', id: 'overview' },
  { icon: ShieldPlus, label: 'Verifiers', id: 'verifiers' },
  { icon: Users, label: 'Users', id: 'users' },
  { icon: Activity, label: 'Activity', id: 'activity' },
];

const COLORS = ['#5fc40f', '#141B12', '#0ea5e9', '#f59e0b'];
const ROLE_FILTERS = ['ALL', 'BUYER', 'VENDOR', 'VERIFIER', 'ADMIN'];

const roleBadge = {
  ADMIN: 'bg-[#141B12] text-[#86EF21]',
  VERIFIER: 'bg-sky-100 text-sky-800',
  VENDOR: 'bg-[#86EF21]/30 text-[#2c5a06]',
  BUYER: 'bg-slate-100 text-slate-700',
};

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [users, setUsers] = useState([]);
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [activity, setActivity] = useState({ recentOrders: [], recentMovements: [] });
  const [verifierModalOpen, setVerifierModalOpen] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState(null);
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
      setMsg(`Verifier ${form.email} registered successfully!`);
      setForm({ name: '', email: '', password: '' });
      setVerifierModalOpen(false);
      loadData();
    } catch (err) {
      setMsg(err.response?.data?.error || 'Could not create verifier');
    }
  };

  const verifiers = users.filter((u) => u.role === 'VERIFIER');
  const approvedVendors = users.filter(
    (u) => u.role === 'VENDOR' && u.vendorProfile?.verificationStatus === 'APPROVED'
  );
  const filteredUsers =
    roleFilter === 'ALL' ? users : users.filter((u) => u.role === roleFilter);

  const roleData = [
    { name: 'Buyers', count: users.filter((u) => u.role === 'BUYER').length },
    { name: 'Vendors', count: users.filter((u) => u.role === 'VENDOR').length },
    { name: 'Verifiers', count: verifiers.length },
    { name: 'Admins', count: users.filter((u) => u.role === 'ADMIN').length },
  ];

  const movementData = Object.entries(
    activity.recentMovements.reduce((acc, m) => {
      acc[m.movementType] = (acc[m.movementType] || 0) + 1;
      return acc;
    }, {})
  ).map(([name, value]) => ({ name, value }));

  return (
    <DashboardShell
      role="admin"
      title="Admin control room"
      subtitle="Marketplace users, verifier registration and activity."
      items={items}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {msg && (
        <div className="mb-4 rounded-2xl bg-[#86EF21]/30 px-4 py-3 text-sm font-medium text-[#141B12]">
          {msg}
        </div>
      )}

      {/* OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard dark icon={UserCheck} label="Registered users" value={users.length} note="Across all 4 roles" />
            <StatCard icon={Boxes} label="Approved vendors" value={approvedVendors.length} note="Verified farms" />
            <StatCard icon={ShieldPlus} label="Verifiers" value={verifiers.length} note="Created by admin" />
            <StatCard icon={Activity} label="Recent orders" value={activity.recentOrders.length} note="Live system count" />
          </div>

          <div className="grid gap-6 xl:grid-cols-2">
            <div className="rounded-3xl bg-white p-6 plate">
              <h2 className="text-lg font-semibold">Users by Role</h2>
              <div className="mt-4 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={roleData}>
                    <XAxis dataKey="name" fontSize={12} axisLine={false} tickLine={false} />
                    <YAxis allowDecimals={false} fontSize={12} axisLine={false} tickLine={false} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#5fc40f" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-3xl bg-white p-6 plate">
              <h2 className="text-lg font-semibold">Inventory Movements by Type</h2>
              <div className="mt-4 h-64">
                {movementData.length === 0 ? (
                  <div className="flex h-full items-center justify-center text-sm text-slate-400">
                    No inventory movements yet
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={movementData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={80}
                        paddingAngle={4}
                      >
                        {movementData.map((_, i) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VERIFIERS TAB */}
      {activeTab === 'verifiers' && (
        <section className="rounded-3xl bg-white p-6 plate">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold">Authorized verifiers</h2>
              <p className="text-xs text-slate-500 mt-0.5">Verifiers review vendor documents and approve or reject listings.</p>
            </div>
            <button
              onClick={() => setVerifierModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#141B12] px-5 py-2.5 text-sm font-medium text-white hover:opacity-90"
            >
              <Plus className="h-4 w-4 text-[#86EF21]" /> Register verifier
            </button>
          </div>

          {verifiers.length === 0 ? (
            <p className="mt-8 text-center text-sm text-slate-500">No verifier accounts created yet.</p>
          ) : (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {verifiers.map((v) => (
                <div key={v.id} className="rounded-2xl border border-slate-200 bg-[#F7F9F2] p-4 flex items-center gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#141B12] font-data text-sm font-bold text-[#86EF21]">
                    {v.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-sm truncate">{v.name}</p>
                    <p className="text-xs text-slate-500 truncate">{v.email}</p>
                    <p className="mt-1 font-data text-[10px] text-slate-400">
                      Added {new Date(v.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* USERS TAB */}
      {activeTab === 'users' && (
        <section className="rounded-3xl bg-white p-6 plate space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold">All registered users ({filteredUsers.length})</h2>
            <div className="flex flex-wrap gap-1.5">
              {ROLE_FILTERS.map((r) => (
                <button
                  key={r}
                  onClick={() => setRoleFilter(r)}
                  className={`rounded-full px-3.5 py-1.5 font-data text-xs transition ${
                    roleFilter === r
                      ? 'bg-[#141B12] text-[#86EF21]'
                      : 'bg-[#EEF2E6] text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-3">User</th>
                  <th className="py-3">Email</th>
                  <th className="py-3">Role</th>
                  <th className="py-3">Vendor Status</th>
                  <th className="py-3">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-[#F7F9F2]">
                    <td className="py-3 font-medium">{u.name}</td>
                    <td className="py-3 text-slate-600">{u.email}</td>
                    <td className="py-3">
                      <span className={`rounded-full px-2.5 py-0.5 font-data text-[11px] font-semibold ${roleBadge[u.role]}`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3 font-data text-slate-500">
                      {u.vendorProfile?.verificationStatus || '—'}
                    </td>
                    <td className="py-3 font-data text-slate-400">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* ACTIVITY TAB (Compact Table + Click Name for Full Details) */}
      {activeTab === 'activity' && (
        <section className="rounded-3xl bg-white p-6 plate">
          <h2 className="text-xl font-semibold">Recent inventory & order activity</h2>
          <p className="mt-1 text-xs text-slate-500">Click any name to inspect full movement details.</p>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-3">Type</th>
                  <th className="py-3">Produce</th>
                  <th className="py-3">Qty</th>
                  <th className="py-3">User (Click for details)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {activity.recentMovements.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-slate-400">
                      No activity recorded yet.
                    </td>
                  </tr>
                ) : (
                  activity.recentMovements.map((m) => (
                    <tr key={m.id} className="hover:bg-[#F7F9F2]">
                      <td className="py-3 font-data font-semibold">{m.movementType}</td>
                      <td className="py-3">{m.listing?.produceType}</td>
                      <td className="py-3 font-data">{m.quantity}</td>
                      <td className="py-3">
                        <button
                          onClick={() => setSelectedActivity(m)}
                          className="font-medium text-[#3f8a0a] underline-offset-2 hover:underline"
                        >
                          {m.user?.name || 'User'}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* MODAL 1: REGISTER VERIFIER */}
      {verifierModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold">Register verifier account</h3>
              <button onClick={() => setVerifierModalOpen(false)}><X className="h-5 w-5" /></button>
            </div>
            <p className="text-xs text-slate-500">Verifiers log in using these credentials (no public signup).</p>
            <form onSubmit={createVerifier} className="space-y-3">
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Full name" className="w-full rounded-xl border border-slate-200 bg-[#F7F9F2] px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#86EF21]" />
              <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="verifier@gleangrid.com" className="w-full rounded-xl border border-slate-200 bg-[#F7F9F2] px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#86EF21]" />
              <input required type="password" minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Password (min 6 chars)" className="w-full rounded-xl border border-slate-200 bg-[#F7F9F2] px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#86EF21]" />
              <button className="w-full rounded-full bg-[#86EF21] py-2.5 text-sm font-semibold text-[#141B12]">
                Create verifier
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: ACTIVITY DETAIL */}
      {selectedActivity && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Activity #{selectedActivity.id}</h3>
              <button onClick={() => setSelectedActivity(null)}><X className="h-5 w-5" /></button>
            </div>
            <div className="space-y-2 rounded-2xl bg-[#EEF2E6] p-4 text-xs">
              <p><strong>Movement Type:</strong> {selectedActivity.movementType}</p>
              <p><strong>Produce:</strong> {selectedActivity.listing?.produceType}</p>
              <p><strong>Quantity:</strong> {selectedActivity.quantity}</p>
              <p><strong>Reason:</strong> {selectedActivity.reason}</p>
              <p><strong>User:</strong> {selectedActivity.user?.name} ({selectedActivity.user?.role})</p>
              <p><strong>Time:</strong> {new Date(selectedActivity.createdAt).toLocaleString()}</p>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}