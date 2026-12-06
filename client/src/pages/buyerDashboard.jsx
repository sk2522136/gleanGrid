import { useEffect, useState } from 'react';
import { LayoutGrid, Boxes, CalendarClock, Bell, PackageCheck, Clock, MessageSquare } from 'lucide-react';
import DashboardShell from '../components/dashboard/DashboardShell';
import StatCard from '../components/dashboard/StatCard';
import axiosClient from '../api/axiosClient';

const items = [
  { icon: LayoutGrid, label: 'Overview', id: 'overview' },
  { icon: Boxes, label: 'My Orders', id: 'orders' },
  { icon: Bell, label: 'Notifications', id: 'alerts' },
];

const tone = {
  ACCEPTED: 'bg-[#86EF21]/30 text-[#2c5a06]',
  PENDING: 'bg-amber-100 text-amber-800',
  COMPLETED: 'bg-sky-100 text-sky-800',
  CANCELLED: 'bg-red-100 text-red-700',
  REJECTED: 'bg-red-100 text-red-700',
};

export default function BuyerDashboard() {
  const [orders, setOrders] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [slotsByVendor, setSlotsByVendor] = useState({});
  const [selectedSlot, setSelectedSlot] = useState({});
  const [noteInput, setNoteInput] = useState({});
  const [msg, setMsg] = useState('');

  const loadData = async () => {
    try {
      const [ordRes, notifRes] = await Promise.all([
        axiosClient.get('/orders/my'),
        axiosClient.get('/notifications'),
      ]);
      const list = ordRes.data.orders || [];
      setOrders(list);
      setNotifications(notifRes.data.notifications || []);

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

  const handleAddNote = async (orderId) => {
    const content = (noteInput[orderId] || '').trim();
    if (!content) return;
    await axiosClient.post(`/notes/order/${orderId}`, { content });
    setNoteInput((p) => ({ ...p, [orderId]: '' }));
    loadData();
  };

  return (
    <DashboardShell role="buyer" title="Portfolio of growth" subtitle="Your reservations, pickup slots and notifications." items={items}>
      {msg && <div className="mb-4 rounded-2xl bg-[#86EF21]/30 px-4 py-3 text-sm font-medium text-[#141B12]">{msg}</div>}

      <section id="overview" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard dark icon={Boxes} label="Total orders" value={orders.length} note="All reservations" />
        <StatCard icon={CalendarClock} label="Accepted pickups" value={orders.filter((o) => o.status === 'ACCEPTED').length} note="Ready for slot" />
        <StatCard icon={PackageCheck} label="Completed orders" value={orders.filter((o) => o.status === 'COMPLETED').length} note="Collected" />
        <StatCard icon={Bell} label="Unread alerts" value={notifications.filter((n) => !n.isRead).length} note="Status updates" />
      </section>

      <section id="orders" className="mt-6 rounded-3xl bg-white p-6 plate">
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
                      {o.pickupSlot ? new Date(o.pickupSlot.slotStart).toLocaleString() : 'No slot booked'}
                    </p>
                    <span className={`rounded-full px-3 py-1 font-data text-xs ${tone[o.status]}`}>{o.status}</span>
                  </div>

                  {o.status === 'ACCEPTED' && !o.pickupSlot && (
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
                                {new Date(s.slotStart).toLocaleString()} ({s.capacity - s.bookedCount} left)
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
                  )}

                  {o.notes?.length > 0 && (
                    <div className="rounded-2xl bg-[#EEF2E6] p-3 text-xs space-y-1">
                      {o.notes.map((n) => <p key={n.id}>• {n.content}</p>)}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-1 min-w-[200px] gap-2">
                      <input
                        placeholder="Add order note..."
                        value={noteInput[o.id] || ''}
                        onChange={(e) => setNoteInput({ ...noteInput, [o.id]: e.target.value })}
                        className="flex-1 rounded-full border border-slate-200 bg-[#F7F9F2] px-3 py-1.5 text-xs outline-none"
                      />
                      <button
                        onClick={() => handleAddNote(o.id)}
                        className="inline-flex items-center gap-1 rounded-full border border-slate-300 px-3 py-1.5 text-xs"
                      >
                        <MessageSquare className="h-3 w-3" /> Send
                      </button>
                    </div>
                    {['PENDING', 'ACCEPTED'].includes(o.status) && (
                      <button
                        onClick={() => handleCancel(o.id)}
                        className="rounded-full border border-red-300 px-4 py-1.5 text-xs text-red-700"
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

      <section id="alerts" className="mt-6 rounded-3xl bg-white p-6 plate">
        <h2 className="text-xl font-semibold">Notifications</h2>
        <ul className="mt-4 space-y-3">
          {notifications.length === 0 ? (
            <li className="text-sm text-slate-500">No notifications yet.</li>
          ) : (
            notifications.map((n) => (
              <li key={n.id} className="flex items-center gap-3 text-sm">
                <span className="h-2 w-2 rounded-full bg-[#86EF21]" />
                {n.message}
              </li>
            ))
          )}
        </ul>
      </section>
    </DashboardShell>
  );
}