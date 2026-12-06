import { useEffect, useState } from 'react';
import {
  LayoutGrid, Boxes, ClipboardList, CalendarClock,
  Plus, TrendingUp, MapPin, FileCheck, History,
} from 'lucide-react';
import DashboardShell from '../components/dashboard/DashboardShell';
import StatCard from '../components/dashboard/StatCard';
import VerifiedBadge from '../components/VerifiedBadge';
import axiosClient from '../api/axiosClient';
import { getProduceImage } from '../utils/produceImage';

const items = [
  { icon: LayoutGrid, label: 'Overview', id: 'overview' },
  { icon: FileCheck, label: 'Verification', id: 'verification' },
  { icon: Boxes, label: 'My listings', id: 'listings' },
  { icon: ClipboardList, label: 'Orders', id: 'orders' },
  { icon: CalendarClock, label: 'Pickup slots', id: 'slots' },
  { icon: History, label: 'Ledger', id: 'ledger' },
];

const tone = {
  ACCEPTED: 'bg-[#86EF21]/30 text-[#2c5a06]',
  PENDING: 'bg-amber-100 text-amber-800',
  REJECTED: 'bg-red-100 text-red-700',
  CANCELLED: 'bg-red-100 text-red-700',
  COMPLETED: 'bg-sky-100 text-sky-800',
};

export default function VendorDashboard() {
  const [profile, setProfile] = useState(null);
  const [listings, setListings] = useState([]);
  const [orders, setOrders] = useState([]);
  const [slots, setSlots] = useState([]);
  const [ledger, setLedger] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [msg, setMsg] = useState('');

  const [newListing, setNewListing] = useState({
    produceType: '', grade: 'A', quantityTotal: '', unit: 'kg',
    harvestDate: '2026-12-06', price: '', pickupArea: '', imageUrl: '',
  });
  const [slotForm, setSlotForm] = useState({ slotStart: '', slotEnd: '', capacity: 5 });
  const [docType, setDocType] = useState('CNIC');
  const [docFile, setDocFile] = useState(null);

  const loadAll = async () => {
    try {
      const [profRes, listRes, ordRes, ledRes] = await Promise.all([
        axiosClient.get('/verification/my-status'),
        axiosClient.get('/listings/my'),
        axiosClient.get('/orders/my'),
        axiosClient.get('/orders/ledger'),
      ]);
      const prof = profRes.data.profile;
      setProfile(prof);
      setListings(listRes.data.listings || []);
      setOrders(ordRes.data.orders || []);
      setLedger(ledRes.data.movements || []);
      if (prof?.id) {
        const sRes = await axiosClient.get(`/slots/vendor/${prof.id}`);
        setSlots(sRes.data.slots || []);
      }
    } catch {}
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleUploadDoc = async (e) => {
    e.preventDefault();
    if (!docFile) return;
    const fd = new FormData();
    fd.append('documentType', docType);
    fd.append('file', docFile);
    try {
      await axiosClient.post('/verification/documents', fd);
      setMsg('Verification document uploaded! Awaiting verifier review.');
      loadAll();
    } catch (err) {
      setMsg(err.response?.data?.error || 'Upload failed');
    }
  };

  const handleCreateListing = async (e) => {
    e.preventDefault();
    try {
      await axiosClient.post('/listings', {
        ...newListing,
        quantityTotal: Number(newListing.quantityTotal),
        price: Number(newListing.price),
      });
      setMsg('Listing published!');
      setShowAddForm(false);
      setNewListing({
        produceType: '', grade: 'A', quantityTotal: '', unit: 'kg',
        harvestDate: '2026-12-06', price: '', pickupArea: '', imageUrl: '',
      });
      loadAll();
    } catch (err) {
      setMsg(err.response?.data?.error || 'Could not create listing');
    }
  };

  const updateOrderStatus = async (id, status) => {
    try {
      await axiosClient.patch(`/orders/${id}/status`, { status });
      setMsg(`Order #${id} marked ${status}.`);
      loadAll();
    } catch (err) {
      setMsg(err.response?.data?.error || 'Update failed');
    }
  };

  const handleAddSlot = async (e) => {
    e.preventDefault();
    try {
      await axiosClient.post('/slots', {
        slotStart: new Date(slotForm.slotStart).toISOString(),
        slotEnd: new Date(slotForm.slotEnd).toISOString(),
        capacity: Number(slotForm.capacity),
      });
      setMsg('Pickup slot added!');
      loadAll();
    } catch (err) {
      setMsg(err.response?.data?.error || 'Could not add slot');
    }
  };

  const isApproved = profile?.verificationStatus === 'APPROVED';

  return (
    <DashboardShell role="vendor" title="Farm gate" subtitle="Your listings, stock, orders and inventory ledger." items={items}>
      {msg && <div className="mb-4 rounded-2xl bg-[#86EF21]/30 px-4 py-3 text-sm font-medium text-[#141B12]">{msg}</div>}

      <div className="mb-4 flex flex-wrap items-center gap-3 rounded-3xl bg-white p-4 plate">
        <VerifiedBadge verified={isApproved} />
        <p className="text-sm text-slate-600">
          {profile?.farmName} · <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{profile?.area}</span>
          {' '}· Status: <strong className="font-data">{profile?.verificationStatus}</strong>
        </p>
      </div>

      <section id="overview" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard dark icon={Boxes} label="Active listings" value={listings.length} note="Published produce" />
        <StatCard icon={TrendingUp} label="Units reserved" value={listings.reduce((s, l) => s + l.quantityReserved, 0)} note="Locked in orders" />
        <StatCard icon={ClipboardList} label="Orders to accept" value={orders.filter((o) => o.status === 'PENDING').length} note="Pending review" />
        <StatCard icon={History} label="Ledger entries" value={ledger.length} note="Traceable movements" />
      </section>

      <section id="verification" className="mt-6 rounded-3xl bg-white p-6 plate">
        <h2 className="text-xl font-semibold">Verification documents</h2>
        <form onSubmit={handleUploadDoc} className="mt-4 flex flex-wrap items-center gap-3">
          <select value={docType} onChange={(e) => setDocType(e.target.value)} className="rounded-full border border-slate-200 bg-[#F7F9F2] px-4 py-2 text-sm">
            <option value="CNIC">CNIC</option>
            <option value="Farm Registration">Farm Registration</option>
          </select>
          <input type="file" required onChange={(e) => setDocFile(e.target.files[0])} className="text-sm" />
          <button className="rounded-full bg-[#141B12] px-5 py-2 text-sm text-white">Upload document</button>
        </form>
        {profile?.notes?.length > 0 && (
          <div className="mt-4 rounded-2xl bg-[#EEF2E6] p-3 text-xs space-y-1">
            <p className="font-semibold">Verifier notes:</p>
            {profile.notes.map((n) => <p key={n.id}>• {n.content}</p>)}
          </div>
        )}
      </section>

      <section id="listings" className="mt-6 rounded-3xl bg-white p-6 plate">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold">My listings</h2>
          {isApproved && (
            <button onClick={() => setShowAddForm(!showAddForm)} className="flex items-center gap-1 rounded-full bg-[#141B12] px-4 py-2 text-sm text-white">
              <Plus className="h-4 w-4" />New listing
            </button>
          )}
        </div>

        {showAddForm && (
          <form onSubmit={handleCreateListing} className="mt-5 grid gap-3 rounded-2xl bg-[#EEF2E6] p-4 sm:grid-cols-2">
            <input required placeholder="Produce type" value={newListing.produceType} onChange={(e) => setNewListing({ ...newListing, produceType: e.target.value })} className="rounded-xl bg-white px-3 py-2 text-sm" />
            <input required type="number" placeholder="Price (PKR)" value={newListing.price} onChange={(e) => setNewListing({ ...newListing, price: e.target.value })} className="rounded-xl bg-white px-3 py-2 text-sm" />
            <select value={newListing.grade} onChange={(e) => setNewListing({ ...newListing, grade: e.target.value })} className="rounded-xl bg-white px-3 py-2 text-sm">
              <option value="A">Grade A</option><option value="B">Grade B</option><option value="C">Grade C</option>
            </select>
            <input required placeholder="Pickup area" value={newListing.pickupArea} onChange={(e) => setNewListing({ ...newListing, pickupArea: e.target.value })} className="rounded-xl bg-white px-3 py-2 text-sm" />
            <input required type="number" placeholder="Total quantity" value={newListing.quantityTotal} onChange={(e) => setNewListing({ ...newListing, quantityTotal: e.target.value })} className="rounded-xl bg-white px-3 py-2 text-sm" />
            <input required placeholder="Unit (kg, 40 kg)" value={newListing.unit} onChange={(e) => setNewListing({ ...newListing, unit: e.target.value })} className="rounded-xl bg-white px-3 py-2 text-sm" />
            <input required type="date" value={newListing.harvestDate} onChange={(e) => setNewListing({ ...newListing, harvestDate: e.target.value })} className="rounded-xl bg-white px-3 py-2 text-sm" />
            <input placeholder="Optional image URL" value={newListing.imageUrl} onChange={(e) => setNewListing({ ...newListing, imageUrl: e.target.value })} className="rounded-xl bg-white px-3 py-2 text-sm" />
            <button className="sm:col-span-2 rounded-full bg-[#86EF21] py-2.5 text-sm font-semibold text-[#141B12]">Publish listing</button>
          </form>
        )}

        <ul className="mt-4 divide-y divide-slate-200">
          {listings.map((p) => {
            const avail = p.quantityTotal - p.quantityReserved;
            return (
              <li key={p.id} className="flex flex-wrap items-center gap-4 py-4">
                <img src={getProduceImage(p)} alt={p.produceType} className="h-14 w-14 rounded-2xl object-cover" />
                <div className="min-w-[10rem] flex-1">
                  <p className="font-medium">{p.produceType}</p>
                  <p className="font-data text-xs text-slate-500">PKR {p.price} / {p.unit}</p>
                </div>
                <div className="w-40">
                  <p className="font-data text-xs text-slate-500">{avail} of {p.quantityTotal} left</p>
                  <div className="mt-1 h-2 rounded-full bg-[#EEF2E6]">
                    <div className="h-2 rounded-full bg-[#5fc40f]" style={{ width: `${(avail / (p.quantityTotal || 1)) * 100}%` }} />
                  </div>
                </div>
                <span className="rounded-full bg-[#EEF2E6] px-3 py-1 font-data text-xs">Grade {p.grade}</span>
              </li>
            );
          })}
        </ul>
      </section>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <section id="orders" className="rounded-3xl bg-white p-6 plate">
          <h2 className="text-xl font-semibold">Incoming orders</h2>
          <ul className="mt-4 divide-y divide-slate-200">
            {orders.map((o) => (
              <li key={o.id} className="py-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-medium">{o.listing?.produceType}</p>
                    <p className="font-data text-xs text-slate-500">Order #{o.id} · {o.buyer?.name} · {o.quantity} {o.listing?.unit}</p>
                  </div>
                  <span className={`rounded-full px-3 py-1 font-data text-xs ${tone[o.status]}`}>{o.status}</span>
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {o.status === 'PENDING' && (
                    <>
                      <button onClick={() => updateOrderStatus(o.id, 'ACCEPTED')} className="rounded-full bg-[#86EF21] px-4 py-1.5 text-xs font-semibold text-[#141B12]">Accept</button>
                      <button onClick={() => updateOrderStatus(o.id, 'REJECTED')} className="rounded-full border border-red-300 px-4 py-1.5 text-xs text-red-700">Decline</button>
                    </>
                  )}
                  {o.status === 'ACCEPTED' && (
                    <button onClick={() => updateOrderStatus(o.id, 'COMPLETED')} className="rounded-full bg-[#141B12] px-4 py-1.5 text-xs font-semibold text-white">Mark completed</button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section id="slots" className="rounded-3xl bg-white p-6 plate">
          <h2 className="text-xl font-semibold">Pickup slots</h2>
          <form onSubmit={handleAddSlot} className="mt-4 space-y-2">
            <input type="datetime-local" required value={slotForm.slotStart} onChange={(e) => setSlotForm({ ...slotForm, slotStart: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs" />
            <input type="datetime-local" required value={slotForm.slotEnd} onChange={(e) => setSlotForm({ ...slotForm, slotEnd: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs" />
            <div className="flex gap-2">
              <input type="number" min="1" required value={slotForm.capacity} onChange={(e) => setSlotForm({ ...slotForm, capacity: e.target.value })} className="w-24 rounded-xl border border-slate-200 px-3 py-2 text-xs" />
              <button className="flex-1 rounded-full bg-[#141B12] px-4 py-2 text-xs text-white">Add slot</button>
            </div>
          </form>
          <ul className="mt-4 space-y-2">
            {slots.map((s) => (
              <li key={s.id} className="rounded-xl bg-[#EEF2E6] px-3 py-2 text-xs">
                {new Date(s.slotStart).toLocaleString()} ({s.bookedCount}/{s.capacity} booked)
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section id="ledger" className="mt-6 rounded-3xl bg-white p-6 plate">
        <h2 className="text-xl font-semibold">Inventory movement ledger</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 text-slate-500">
              <tr><th className="py-2">Type</th><th className="py-2">Produce</th><th className="py-2">Qty</th><th className="py-2">Reason</th><th className="py-2">By</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {ledger.map((m) => (
                <tr key={m.id}>
                  <td className="py-2.5 font-data font-semibold">{m.movementType}</td>
                  <td className="py-2.5">{m.listing?.produceType}</td>
                  <td className="py-2.5 font-data">{m.quantity}</td>
                  <td className="py-2.5 text-slate-600">{m.reason}</td>
                  <td className="py-2.5 text-slate-500">{m.user?.name}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </DashboardShell>
  );
}