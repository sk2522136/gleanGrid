import { useEffect, useState } from 'react';
import {
  LayoutGrid, Boxes, ClipboardList, CalendarClock,
  Plus, TrendingUp, MapPin, FileCheck, History, X, Pencil, FileText,
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts';
import DashboardShell from '../components/dashboard/DashboardShell';
import StatCard from '../components/dashboard/StatCard';
import VerifiedBadge from '../components/VerifiedBadge';
import axiosClient from '../api/axiosClient';

const items = [
  { icon: LayoutGrid, label: 'Overview', id: 'overview' },
  { icon: Boxes, label: 'My listings', id: 'listings' },
  { icon: ClipboardList, label: 'Orders', id: 'orders' },
  { icon: CalendarClock, label: 'Pickup slots', id: 'slots' },
  { icon: History, label: 'Ledger', id: 'ledger' },
  { icon: FileCheck, label: 'Verification', id: 'verification' },
];

const tone = {
  ACCEPTED: 'bg-[#86EF21]/30 text-[#2c5a06]',
  PENDING: 'bg-amber-100 text-amber-800',
  REJECTED: 'bg-red-100 text-red-700',
  CANCELLED: 'bg-red-100 text-red-700',
  COMPLETED: 'bg-sky-100 text-sky-800',
};

const PIE_COLORS = ['#f59e0b', '#86EF21', '#0ea5e9', '#ef4444'];

export default function VendorDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [profile, setProfile] = useState(null);
  const [listings, setListings] = useState([]);
  const [orders, setOrders] = useState([]);
  const [slots, setSlots] = useState([]);
  const [ledger, setLedger] = useState([]);
  const [msg, setMsg] = useState('');

  // Modals
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [stockModalItem, setStockModalItem] = useState(null);
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [selectedLedger, setSelectedLedger] = useState(null);
    const [modalError, setModalError] = useState('');


  // Forms
  const [newListing, setNewListing] = useState({
    produceType: '', grade: 'A', quantityTotal: '', unit: 'kg',
    harvestDate: '2026-12-06', price: '', pickupArea: '',
  });
  const [listingImage, setListingImage] = useState(null);
  const [stockChange, setStockChange] = useState({ addQuantity: '', reason: '' });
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
      setDocFile(null);
      loadAll();
    } catch (err) {
      setMsg(err.response?.data?.error || 'Upload failed');
    }
  };

  const handleCreateListing = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(newListing).forEach(([k, v]) => fd.append(k, v));
    if (listingImage) fd.append('image', listingImage);

    try {
      await axiosClient.post('/listings', fd);
      setMsg('Listing published!');
      setAddModalOpen(false);
      setListingImage(null);
      setNewListing({
        produceType: '', grade: 'A', quantityTotal: '', unit: 'kg',
        harvestDate: '2026-12-06', price: '', pickupArea: '',
      });
      loadAll();
    } catch (err) {
      setMsg(err.response?.data?.error || 'Could not create listing');
    }
  };

  const handleAdjustStock = async (e) => {
    e.preventDefault();
    try {
      await axiosClient.patch(`/listings/${stockModalItem.id}/stock`, {
        addQuantity: Number(stockChange.addQuantity),
        reason: stockChange.reason || 'Stock adjusted by vendor',
      });
      setMsg(`Stock updated for ${stockModalItem.produceType} and recorded in ledger!`);
      setStockModalItem(null);
      setStockChange({ addQuantity: '', reason: '' });
      loadAll();
    } catch (err) {
      setMsg(err.response?.data?.error || 'Could not update stock');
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
      setSlotForm({ slotStart: '', slotEnd: '', capacity: 5 });
      loadAll();
    } catch (err) {
      setMsg(err.response?.data?.error || 'Could not add slot');
    }
  };

  const isApproved = profile?.verificationStatus === 'APPROVED';

  const stockChartData = listings.slice(0, 6).map((l) => ({
    name: l.produceType.slice(0, 12),
    Available: Math.max(0, l.quantityTotal - l.quantityReserved),
    Reserved: l.quantityReserved,
  }));

  const orderChartData = [
    { name: 'Pending', value: orders.filter((o) => o.status === 'PENDING').length },
    { name: 'Accepted', value: orders.filter((o) => o.status === 'ACCEPTED').length },
    { name: 'Completed', value: orders.filter((o) => o.status === 'COMPLETED').length },
    { name: 'Cancelled/Rej', value: orders.filter((o) => ['CANCELLED', 'REJECTED'].includes(o.status)).length },
  ].filter((d) => d.value > 0);

  return (
    <DashboardShell
      role="vendor"
      title={profile?.farmName || 'Farm gate'}
      subtitle="Manage your listings, stock, orders, pickup slots, and verification."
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
          <div className="flex flex-wrap items-center gap-3 rounded-3xl bg-white p-4 plate">
            <VerifiedBadge verified={isApproved} />
            <p className="text-sm text-slate-600">
              {profile?.farmName} ·{' '}
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" />{profile?.area}
              </span>{' '}
              · Status: <strong className="font-data">{profile?.verificationStatus}</strong>
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard dark icon={Boxes} label="Active listings" value={listings.length} note="Published produce" />
            <StatCard icon={TrendingUp} label="Units reserved" value={listings.reduce((s, l) => s + l.quantityReserved, 0)} note="Locked in orders" />
            <StatCard icon={ClipboardList} label="Orders to accept" value={orders.filter((o) => o.status === 'PENDING').length} note="Pending review" />
            <StatCard icon={History} label="Ledger entries" value={ledger.length} note="Traceable movements" />
          </div>

          <div className="grid gap-6 xl:grid-cols-2">
            <div className="rounded-3xl bg-white p-6 plate">
              <h2 className="text-lg font-semibold">Inventory: Available vs Reserved</h2>
              <div className="mt-4 h-64">
                {stockChartData.length === 0 ? (
                  <div className="flex h-full items-center justify-center text-sm text-slate-400">
                    Add listings to see live stock chart
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stockChartData}>
                      <XAxis dataKey="name" fontSize={12} axisLine={false} tickLine={false} />
                      <YAxis fontSize={12} axisLine={false} tickLine={false} />
                      <Tooltip />
                      <Bar dataKey="Available" fill="#5fc40f" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="Reserved" fill="#141B12" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            <div className="rounded-3xl bg-white p-6 plate">
              <h2 className="text-lg font-semibold">Orders by Status</h2>
              <div className="mt-4 h-64">
                {orderChartData.length === 0 ? (
                  <div className="flex h-full items-center justify-center text-sm text-slate-400">
                    No orders received yet
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={orderChartData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={4}>
                        {orderChartData.map((_, idx) => (
                          <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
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

      {/* LISTINGS TAB */}
      {activeTab === 'listings' && (
        <section className="rounded-3xl bg-white p-6 plate">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold">My listings</h2>
            {isApproved ? (
              <button
                onClick={() => setAddModalOpen(true)}
                className="flex items-center gap-1 rounded-full bg-[#141B12] px-4 py-2 text-sm text-white hover:opacity-90"
              >
                <Plus className="h-4 w-4" /> New listing
              </button>
            ) : (
              <span className="text-xs text-amber-700 font-medium">
                Upload & get verification approved to publish listings.
              </span>
            )}
          </div>

          <ul className="mt-4 divide-y divide-slate-200">
            {listings.length === 0 ? (
              <li className="py-8 text-center text-sm text-slate-500">No listings created yet.</li>
            ) : (
              listings.map((p) => {
                const avail = p.quantityTotal - p.quantityReserved;
                return (
                  <li key={p.id} className="flex flex-wrap items-center gap-4 py-4">
                          {p.imageUrl && (
                            <img src={p.imageUrl} alt={p.produceType} className="h-14 w-14 rounded-2xl object-cover" />
                          )}                    
                          
                          <div className="min-w-[10rem] flex-1">
                      <p className="font-medium">{p.produceType}</p>
                      <p className="font-data text-xs text-slate-500">PKR {p.price} / {p.unit} · {p.pickupArea}</p>
                    </div>
                    <div className="w-36">
                      <p className="font-data text-xs text-slate-500">{avail} of {p.quantityTotal} left</p>
                      <div className="mt-1 h-2 rounded-full bg-[#EEF2E6]">
                        <div className="h-2 rounded-full bg-[#5fc40f]" style={{ width: `${(avail / (p.quantityTotal || 1)) * 100}%` }} />
                      </div>
                    </div>
                    <span className="rounded-full bg-[#EEF2E6] px-3 py-1 font-data text-xs">Grade {p.grade}</span>
                    <button
                      onClick={() => {
                        setStockModalItem(p);
                        setStockChange({ addQuantity: '', reason: '' });
                      }}
                      className="inline-flex items-center gap-1 rounded-full border border-slate-300 px-3 py-1.5 text-xs font-medium hover:bg-[#EEF2E6]"
                    >
                      <Pencil className="h-3 w-3" /> Edit stock
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </section>
      )}

      {/* ORDERS TAB (No Order Notes) */}
      {activeTab === 'orders' && (
        <section className="rounded-3xl bg-white p-6 plate">
          <h2 className="text-xl font-semibold">Incoming orders</h2>
          {orders.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">No orders yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-200">
              {orders.map((o) => (
                <li key={o.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                  <div>
                    <p className="font-medium">{o.listing?.produceType}</p>
                    <p className="font-data text-xs text-slate-500">
                      Order #{o.id} · {o.buyer?.name} · {o.quantity} {o.listing?.unit}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-full px-3 py-1 font-data text-xs ${tone[o.status]}`}>{o.status}</span>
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
          )}
        </section>
      )}

      {/* PICKUP SLOTS TAB (Optimized Full-Width Layout) */}
      {activeTab === 'slots' && (
        <div className="space-y-6">
          <section className="rounded-3xl bg-white p-6 plate">
            <h2 className="text-xl font-semibold">Create pickup window</h2>
            <p className="mt-1 text-xs text-slate-500">Set when buyers can collect accepted orders and how many orders fit in each window.</p>
            <form onSubmit={handleAddSlot} className="mt-4 grid gap-4 md:grid-cols-4 items-end">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Start Date & Time</label>
                <input type="datetime-local" required value={slotForm.slotStart} onChange={(e) => setSlotForm({ ...slotForm, slotStart: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-[#F7F9F2] px-3 py-2.5 text-xs" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">End Date & Time</label>
                <input type="datetime-local" required value={slotForm.slotEnd} onChange={(e) => setSlotForm({ ...slotForm, slotEnd: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-[#F7F9F2] px-3 py-2.5 text-xs" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Max Orders (Capacity)</label>
                <input type="number" min="1" required value={slotForm.capacity} onChange={(e) => setSlotForm({ ...slotForm, capacity: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-[#F7F9F2] px-3 py-2.5 text-xs" />
              </div>
              <button className="rounded-full bg-[#141B12] px-5 py-2.5 text-xs font-semibold text-white hover:opacity-90">
                + Add Pickup Slot
              </button>
            </form>
          </section>

          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {slots.length === 0 ? (
              <div className="col-span-full rounded-3xl bg-white p-8 text-center text-sm text-slate-500 plate">
                No pickup slots published yet.
              </div>
            ) : (
              slots.map((s) => (
                <div key={s.id} className="rounded-3xl bg-white p-5 plate space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-data text-xs text-slate-500">
                      {new Date(s.slotStart).toLocaleDateString()}
                    </span>
                    <span className="rounded-full bg-[#86EF21]/30 px-2.5 py-0.5 font-data text-xs font-semibold text-[#141B12]">
                      {s.bookedCount}/{s.capacity} booked
                    </span>
                  </div>
                  <p className="font-semibold text-sm">
                    {new Date(s.slotStart).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} —{' '}
                    {new Date(s.slotEnd).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                  <div className="h-2 rounded-full bg-[#EEF2E6]">
                    <div
                      className="h-2 rounded-full bg-[#5fc40f]"
                      style={{ width: `${Math.min(100, (s.bookedCount / (s.capacity || 1)) * 100)}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </section>
        </div>
      )}

      {/* LEDGER TAB (Compact + Clickable Actor/Name Modal) */}
      {activeTab === 'ledger' && (
        <section className="rounded-3xl bg-white p-6 plate">
          <h2 className="text-xl font-semibold">Inventory movement ledger</h2>
          <p className="mt-1 text-xs text-slate-500">Click any user name to inspect full movement details.</p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-2.5">Type</th>
                  <th className="py-2.5">Produce</th>
                  <th className="py-2.5">Qty</th>
                  <th className="py-2.5">By (Click for details)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {ledger.map((m) => (
                  <tr key={m.id} className="hover:bg-[#F7F9F2]">
                    <td className="py-3 font-data font-semibold">{m.movementType}</td>
                    <td className="py-3">{m.listing?.produceType}</td>
                    <td className="py-3 font-data">{m.quantity}</td>
                    <td className="py-3">
                      <button
                        onClick={() => setSelectedLedger(m)}
                        className="font-medium text-[#3f8a0a] underline-offset-2 hover:underline"
                      >
                        {m.user?.name || 'User'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* VERIFICATION TAB (Compact Row List + Click to Open Window) */}
      {activeTab === 'verification' && (
        <div className="space-y-6">
          <section className="rounded-3xl bg-white p-6 plate">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-semibold">Upload verification document</h2>
              <VerifiedBadge verified={isApproved} />
            </div>
            <form onSubmit={handleUploadDoc} className="mt-4 flex flex-wrap items-center gap-3">
              <select value={docType} onChange={(e) => setDocType(e.target.value)} className="rounded-full border border-slate-200 bg-[#F7F9F2] px-4 py-2 text-sm">
                <option value="CNIC">CNIC</option>
                <option value="Farm Registration">Farm Registration</option>
              </select>
              <input type="file" accept="image/*,.pdf" required onChange={(e) => setDocFile(e.target.files[0])} className="text-xs" />
              <button className="rounded-full bg-[#141B12] px-5 py-2 text-sm font-medium text-white">
                Upload document
              </button>
            </form>
          </section>

          <section className="rounded-3xl bg-white p-6 plate">
            <h2 className="text-lg font-semibold">Submitted documents & review notes</h2>
            <ul className="mt-3 divide-y divide-slate-100">
              {profile?.documents?.length > 0 ? (
                profile.documents.map((doc) => (
                  <li key={doc.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                    <button
                      onClick={() => setSelectedDoc(doc)}
                      className="inline-flex items-center gap-2 font-medium text-[#141B12] hover:text-[#3f8a0a]"
                    >
                      <FileText className="h-4 w-4 text-[#5fc40f]" />
                      <span className="underline-offset-2 hover:underline">{doc.documentType}</span>
                    </button>
                    <span className="font-data text-xs text-slate-400">
                      {new Date(doc.uploadedAt).toLocaleDateString()}
                    </span>
                  </li>
                ))
              ) : (
                <li className="py-4 text-xs text-slate-500">No documents uploaded yet.</li>
              )}
            </ul>

            {profile?.notes?.length > 0 && (
              <div className="mt-4 rounded-2xl bg-red-50 p-4 text-xs text-red-800 space-y-1">
                <p className="font-semibold">Verifier notes:</p>
                {profile.notes.map((n) => (
                  <p key={n.id}>• {n.content}</p>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* MODAL 1: NEW LISTING WITH IMAGE UPLOAD */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold">New produce listing</h3>
              <button onClick={() => setAddModalOpen(false)}><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={handleCreateListing} className="grid gap-3 sm:grid-cols-2">
              <input required placeholder="Produce type" value={newListing.produceType} onChange={(e) => setNewListing({ ...newListing, produceType: e.target.value })} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
              <input required type="number" placeholder="Price (PKR)" value={newListing.price} onChange={(e) => setNewListing({ ...newListing, price: e.target.value })} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
              <select value={newListing.grade} onChange={(e) => setNewListing({ ...newListing, grade: e.target.value })} className="rounded-xl border border-slate-200 px-3 py-2 text-sm">
                <option value="A">Grade A</option><option value="B">Grade B</option><option value="C">Grade C</option>
              </select>
              <input required placeholder="Pickup area" value={newListing.pickupArea} onChange={(e) => setNewListing({ ...newListing, pickupArea: e.target.value })} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
              <input required type="number" placeholder="Total quantity" value={newListing.quantityTotal} onChange={(e) => setNewListing({ ...newListing, quantityTotal: e.target.value })} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
              <input required placeholder="Unit (kg, 40 kg)" value={newListing.unit} onChange={(e) => setNewListing({ ...newListing, unit: e.target.value })} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
              <input required type="date" value={newListing.harvestDate} onChange={(e) => setNewListing({ ...newListing, harvestDate: e.target.value })} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">Produce Image</label>
                <input type="file" required accept="image/*" onChange={(e) => setListingImage(e.target.files[0])} className="w-full text-xs" />
              </div>
              <button className="sm:col-span-2 rounded-full bg-[#86EF21] py-2.5 text-sm font-semibold text-[#141B12]">
                Publish listing
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: EDIT STOCK (RECORDS ADJUSTMENT IN LEDGER) */}
      {stockModalItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold">Edit stock — {stockModalItem.produceType}</h3>
              <button onClick={() => setStockModalItem(null)}><X className="h-5 w-5" /></button>
            </div>
            <p className="text-xs text-slate-500">
              Current total: {stockModalItem.quantityTotal} {stockModalItem.unit} (Reserved: {stockModalItem.quantityReserved}). Enter positive number to add stock or negative to reduce.
            </p>
            <form onSubmit={handleAdjustStock} className="space-y-3">
              <input
                type="number"
                required
                placeholder="e.g. 50 or -10"
                value={stockChange.addQuantity}
                onChange={(e) => setStockChange({ ...stockChange, addQuantity: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="Reason (e.g. Fresh harvest added)"
                value={stockChange.reason}
                onChange={(e) => setStockChange({ ...stockChange, reason: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <button className="w-full rounded-full bg-[#141B12] py-2.5 text-sm font-semibold text-white">
                Save & Record in Ledger
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: VIEW DOCUMENT */}
      {selectedDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">{selectedDoc.documentType}</h3>
              <button onClick={() => setSelectedDoc(null)}><X className="h-5 w-5" /></button>
            </div>
            {/\.(jpg|jpeg|png|webp)$/i.test(selectedDoc.filePath) ? (
              <img src={selectedDoc.filePath} alt={selectedDoc.documentType} className="max-h-96 w-full rounded-2xl object-contain bg-slate-100" />
            ) : (
              <a href={selectedDoc.filePath} target="_blank" rel="noreferrer" className="block rounded-2xl bg-[#EEF2E6] p-4 text-center text-sm font-medium underline">
                Open Document in New Tab
              </a>
            )}
          </div>
        </div>
      )}

      {/* MODAL 4: LEDGER DETAIL */}
      {selectedLedger && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Ledger Entry #{selectedLedger.id}</h3>
              <button onClick={() => setSelectedLedger(null)}><X className="h-5 w-5" /></button>
            </div>
            <div className="space-y-2 rounded-2xl bg-[#EEF2E6] p-4 text-xs">
              <p><strong>Movement Type:</strong> {selectedLedger.movementType}</p>
              <p><strong>Produce:</strong> {selectedLedger.listing?.produceType}</p>
              <p><strong>Quantity:</strong> {selectedLedger.quantity}</p>
              <p><strong>Reason:</strong> {selectedLedger.reason}</p>
              <p><strong>Performed By:</strong> {selectedLedger.user?.name} ({selectedLedger.user?.role})</p>
              <p><strong>Time:</strong> {new Date(selectedLedger.createdAt).toLocaleString()}</p>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}