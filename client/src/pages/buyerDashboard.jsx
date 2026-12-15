import { useEffect, useState } from 'react';
import { LayoutGrid, Boxes, CalendarClock, PackageCheck, Clock } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import DashboardShell from '../components/dashboard/DashboardShell';
import StatCard from '../components/dashboard/StatCard';
import axiosClient from '../api/axiosClient';

const items = [
  { icon: LayoutGrid, label: 'Overview', id: 'overview' },
  { icon: Boxes, label: 'My Orders', id: 'orders' },
];

const tone = {
  ACCEPTED: 'bg-[#86EF21]/30 text-[#2c5a06]',
  PENDING: 'bg-amber-100 text-amber-800',
  COMPLETED: 'bg-sky-100 text-sky-800',
  CANCELLED: 'bg-red-100 text-red-700',
  REJECTED: 'bg-red-100 text-red-700',
};

const COLORS = ['#f59e0b', '#86EF21', '#0ea5e9', '#ef4444'];

export default function BuyerDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [orders, setOrders] = useState([]);
  const [slotsByVendor, setSlotsByVendor] = useState({});
  const [selectedSlot, setSelectedSlot] = useState({});
  const [msg, setMsg] = useState('');

  const loadData = async () => {
    try {
      const ordRes = await axiosClient.get('/orders/my');
      const list = ordRes.data.orders || [];
      setOrders(list);

      const vendorIds = [
        ...new Set(
          list
            .filter((o) => o.status === 'ACCEPTED' && !o.pickupSlotId)
            .map((o) => o.listing?.vendorProfileId)
            .filter(Boolean)
        ),
      ];
      const map = {};
      await Promise.all(
        vendorIds.map(async (vid) => {
          const sRes = await axiosClient.get(`/slots/vendor/${vid}`);
          map[vid] = sRes.data.slots || [];
        })
      );
      setSlotsByVendor(map);
    } catch {}
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleBookSlot = async (orderId, vendorProfileId) => {
    const slotId = selectedSlot[orderId] || slotsByVendor[vendorProfileId]?.[0]?.id;
    if (!slotId) return;
    try {
      await axiosClient.post('/slots/book', { orderId, slotId: Number(slotId) });
      setMsg(`Pickup slot booked for Order #${orderId}.`);
      loadData();
    } catch (err) {
      setMsg(err.response?.data?.error || 'Could not book slot');
    }
  };

  const handleCancel = async (orderId) => {
    try {
      await axiosClient.patch(`/orders/${orderId}/status`, { status: 'CANCELLED' });
      setMsg(`Order #${orderId} cancelled and stock released.`);
      loadData();
    } catch (err) {
      setMsg(err.response?.data?.error || 'Could not cancel order');
    }
  };

  const statusChartData = [
    { name: 'Pending', count: orders.filter((o) => o.status === 'PENDING').length },
    { name: 'Accepted', count: orders.filter((o) => o.status === 'ACCEPTED').length },
    { name: 'Completed', count: orders.filter((o) => o.status === 'COMPLETED').length },
    { name: 'Cancelled', count: orders.filter((o) => ['CANCELLED', 'REJECTED'].includes(o.status)).length },
  ];

  const qtyByProduce = Object.entries(
    orders.reduce((acc, o) => {
      const k = o.listing?.produceType || 'Produce';
      acc[k] = (acc[k] || 0) + o.quantity;
      return acc;
    }, {})
  ).map(([name, value]) => ({ name, value }));

  return (
    <DashboardShell
      role="buyer"
      title="Portfolio of growth"
      subtitle="Your reservations and pickup slots."
      items={items}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {msg && <div className="mb-4 rounded-2xl bg-[#86EF21]/30 px-4 py-3 text-sm font-medium text-[#141B12]">{msg}</div>}

      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard dark icon={Boxes} label="Total orders" value={orders.length} note="All reservations" />
            <StatCard icon={CalendarClock} label="Accepted pickups" value={orders.filter((o) => o.status === 'ACCEPTED').length} note="Ready for slot" />
            <StatCard icon={PackageCheck} label="Completed orders" value={orders.filter((o) => o.status === 'COMPLETED').length} note="Collected" />
            <StatCard icon={Clock} label="Pending orders" value={orders.filter((o) => o.status === 'PENDING').length} note="Awaiting vendor" />
          </div>

          <div className="grid gap-6 xl:grid-cols-2">
            <div className="rounded-3xl bg-white p-6 plate">
              <h2 className="text-lg font-semibold">Orders by Status</h2>
              <div className="mt-4 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={statusChartData}>
                    <XAxis dataKey="name" fontSize={12} axisLine={false} tickLine={false} />
                    <YAxis allowDecimals={false} fontSize={12} axisLine={false} tickLine={false} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#5fc40f" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-3xl bg-white p-6 plate">
              <h2 className="text-lg font-semibold">Reserved Quantity by Produce</h2>
              <div className="mt-4 h-64">
                {qtyByProduce.length === 0 ? (
                  <div className="flex h-full items-center justify-center text-sm text-slate-400">
                    Reserve produce to see breakdown
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={qtyByProduce} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={4}>
                        {qtyByProduce.map((_, i) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <section className="rounded-3xl bg-white p-6 plate">
          <h2 className="text-xl font-semibold">My orders</h2>
          {orders.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">No orders yet. Browse the marketplace to reserve produce.</p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-200">
              {orders.map((o) => {
                const vendorSlots = slotsByVendor[o.listing?.vendorProfileId] || [];
                return (
                  <li key={o.id} className="space-y-3 py-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-medium">{o.listing?.produceType}</p>
                        <p className="font-data text-xs text-slate-500">
                          Order #{o.id} · {o.quantity} {o.listing?.unit} · {o.listing?.vendorProfile?.farmName}
                        </p>
                      </div>
                      <p className="flex items-center gap-1 text-sm text-slate-500">
                        <Clock className="h-3.5 w-3.5" />
                        {o.pickupSlot
                          ? `${new Date(o.pickupSlot.slotStart).toLocaleDateString()} · ${new Date(o.pickupSlot.slotStart).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} – ${new Date(o.pickupSlot.slotEnd).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                          : 'No slot booked'}                      </p>
                      <span className={`rounded-full px-3 py-1 font-data text-xs ${tone[o.status]}`}>{o.status}</span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      {o.status === 'ACCEPTED' && !o.pickupSlot ? (
                        <div className="flex flex-wrap items-center gap-2">
                          {vendorSlots.length > 0 ? (
                            <>
                              <select
                                value={selectedSlot[o.id] || vendorSlots[0].id}
                                onChange={(e) => setSelectedSlot({ ...selectedSlot, [o.id]: e.target.value })}
                                className="rounded-full border border-slate-200 bg-[#F7F9F2] px-3 py-1.5 text-xs"
                              >
                                {vendorSlots.map((s) => (
                                  <option key={s.id} value={s.id} disabled={s.bookedCount >= s.capacity}>
                                    {new Date(s.slotStart).toLocaleDateString()} · {new Date(s.slotStart).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} – {new Date(s.slotEnd).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} ({s.capacity - s.bookedCount} left)
                                  </option>
                                ))}
                              </select>
                              <button
                                onClick={() => handleBookSlot(o.id, o.listing?.vendorProfileId)}
                                className="rounded-full bg-[#86EF21] px-4 py-1.5 text-xs font-semibold text-[#141B12]"
                              >
                                Book pickup slot
                              </button>
                            </>
                          ) : (
                            <span className="text-xs text-slate-500">Waiting for vendor to publish pickup slots.</span>
                          )}
                        </div>
                      ) : <span />}

                      {['PENDING', 'ACCEPTED'].includes(o.status) && (
                        <button
                          onClick={() => handleCancel(o.id)}
                          className="rounded-full border border-red-300 px-4 py-1.5 text-xs text-red-700 hover:bg-red-50"
                        >
                          Cancel & release stock
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}
    </DashboardShell>
  );
}