import { useEffect, useState } from 'react';
import { LayoutGrid, ClipboardCheck, ShieldCheck, ShieldX, FileText, ExternalLink } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import DashboardShell from '../components/dashboard/DashboardShell';
import StatCard from '../components/dashboard/StatCard';
import VerifiedBadge from '../components/VerifiedBadge';
import axiosClient from '../api/axiosClient';

const items = [
  { icon: LayoutGrid, label: 'Overview', id: 'overview' },
  { icon: ClipboardCheck, label: 'Inspection queue', id: 'queue' },
];

const COLORS = ['#5fc40f', '#141B12', '#0ea5e9', '#f59e0b'];

export default function VerifierDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [queue, setQueue] = useState([]);
  const [rejectingId, setRejectingId] = useState(null);
  const [rejectNote, setRejectNote] = useState('');
  const [msg, setMsg] = useState('');

  const loadQueue = async () => {
    try {
      const res = await axiosClient.get('/verification/queue');
      setQueue(res.data.vendors || []);
    } catch {}
  };

  useEffect(() => {
    loadQueue();
  }, []);

  const handleApprove = async (vendorProfileId) => {
    try {
      await axiosClient.patch(`/verification/${vendorProfileId}/review`, {
        status: 'APPROVED',
      });
      setRejectingId(null);
      setMsg(`Vendor #${vendorProfileId} approved.`);
      loadQueue();
    } catch (err) {
      setMsg(err.response?.data?.error || 'Approval failed');
    }
  };

  const handleConfirmReject = async (vendorProfileId) => {
    if (!rejectNote.trim()) {
      setMsg('Please enter a reason before rejecting.');
      return;
    }
    try {
      await axiosClient.patch(`/verification/${vendorProfileId}/review`, {
        status: 'REJECTED',
        note: rejectNote.trim(),
      });
      setRejectingId(null);
      setRejectNote('');
      setMsg(`Vendor #${vendorProfileId} rejected with note.`);
      loadQueue();
    } catch (err) {
      setMsg(err.response?.data?.error || 'Rejection failed');
    }
  };

  const count = (s) => queue.filter((r) => r.verificationStatus === s).length;

  const statusData = [
    { name: 'Pending', count: count('PENDING') },
    { name: 'Approved', count: count('APPROVED') },
    { name: 'Rejected', count: count('REJECTED') },
    { name: 'Unverified', count: count('UNVERIFIED') },
  ];

  const areaData = Object.entries(
    queue.reduce((acc, v) => {
      const key = v.area || 'Other';
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {})
  ).map(([name, value]) => ({ name, value }));

  return (
    <DashboardShell
      role="verifier"
      title="Inspection queue"
      subtitle="Review vendor documents and manage verification status."
      items={items}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {msg && (
        <div className="mb-4 rounded-2xl bg-[#86EF21]/30 px-4 py-3 text-sm font-medium text-[#141B12]">
          {msg}
        </div>
      )}

      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard dark icon={ClipboardCheck} label="Awaiting review" value={count('PENDING')} note="Pending documents" />
            <StatCard icon={ShieldCheck} label="Approved vendors" value={count('APPROVED')} note="Verified farms" />
            <StatCard icon={ShieldX} label="Rejected vendors" value={count('REJECTED')} note="With review notes" />
          </div>

          <div className="grid gap-6 xl:grid-cols-2">
            <div className="rounded-3xl bg-white p-6 plate">
              <h2 className="text-lg font-semibold">Verification Status Breakdown</h2>
              <div className="mt-4 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={statusData}>
                    <XAxis dataKey="name" fontSize={12} axisLine={false} tickLine={false} />
                    <YAxis allowDecimals={false} fontSize={12} axisLine={false} tickLine={false} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#141B12" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-3xl bg-white p-6 plate">
              <h2 className="text-lg font-semibold">Vendors by Area</h2>
              <div className="mt-4 h-64">
                {areaData.length === 0 ? (
                  <div className="flex h-full items-center justify-center text-sm text-slate-400">
                    No vendors yet
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={areaData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={80}
                        paddingAngle={4}
                      >
                        {areaData.map((_, i) => (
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

      {activeTab === 'queue' && (
        <section className="space-y-4">
          {queue.length === 0 ? (
            <div className="rounded-3xl bg-white p-8 text-center text-sm text-slate-500 plate">
              No vendor profiles found.
            </div>
          ) : (
            queue.map((r) => {
              const isApproved = r.verificationStatus === 'APPROVED';
              return (
                <div key={r.id} className="rounded-3xl bg-white p-6 plate">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-xl font-semibold">{r.farmName}</h3>
                      <p className="text-sm text-slate-500">
                        {r.user?.name} ({r.user?.email}) · {r.area}
                      </p>
                    </div>
                    {isApproved ? (
                      <VerifiedBadge verified />
                    ) : r.verificationStatus === 'REJECTED' ? (
                      <span className="rounded-full bg-red-100 px-3 py-1 font-data text-xs text-red-700">
                        Rejected
                      </span>
                    ) : (
                      <VerifiedBadge verified={false} />
                    )}
                  </div>

                  {/* Uploaded Documents */}
                  <div className="mt-4 flex flex-wrap gap-3">
                    {r.documents?.length > 0 ? (
                      r.documents.map((d) => {
                        const isImg = /\.(jpg|jpeg|png|webp)$/i.test(d.filePath);
                        return (
                          <a
                            key={d.id}
                            href={d.filePath}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-[#EEF2E6] px-3 py-2 text-xs font-medium text-[#141B12] hover:border-[#86EF21]"
                          >
                            {isImg ? (
                              <img src={d.filePath} alt={d.documentType} className="h-8 w-8 rounded-lg object-cover" />
                            ) : (
                              <FileText className="h-4 w-4" />
                            )}
                            <span>{d.documentType}</span>
                            <ExternalLink className="h-3 w-3 text-slate-400" />
                          </a>
                        );
                      })
                    ) : (
                      <span className="text-xs text-slate-400">No documents uploaded yet.</span>
                    )}
                  </div>

                  {/* Always show saved notes */}
                  {r.notes?.length > 0 && (
                    <div className="mt-4 rounded-2xl bg-[#EEF2E6] p-3 text-xs space-y-1">
                      <p className="font-semibold">Notes:</p>
                      {r.notes.map((n) => (
                        <p key={n.id}>• {n.content}</p>
                      ))}
                    </div>
                  )}

                  {/* Approved -> Reject button (opens note box). Not Approved -> Approve button only. */}
                  <div className="mt-4">
                    {isApproved ? (
                      rejectingId === r.id ? (
                        <div className="space-y-2">
                          <textarea
                            value={rejectNote}
                            onChange={(e) => setRejectNote(e.target.value)}
                            placeholder="Write rejection reason..."
                            rows={2}
                            className="w-full rounded-2xl border border-red-200 bg-[#F7F9F2] p-3 text-sm outline-none focus:ring-2 focus:ring-red-400"
                          />
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleConfirmReject(r.id)}
                              className="rounded-full bg-red-600 px-5 py-2 text-sm font-semibold text-white"
                            >
                              Confirm Reject
                            </button>
                            <button
                              onClick={() => {
                                setRejectingId(null);
                                setRejectNote('');
                              }}
                              className="rounded-full border border-slate-300 px-4 py-2 text-sm text-slate-600"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          onClick={() => {
                            setRejectingId(r.id);
                            setRejectNote('');
                          }}
                          className="rounded-full border border-red-300 px-5 py-2 text-sm font-medium text-red-700 hover:bg-red-50"
                        >
                          Reject
                        </button>
                      )
                    ) : (
                      <button
                        onClick={() => handleApprove(r.id)}
                        className="rounded-full bg-[#86EF21] px-5 py-2 text-sm font-semibold text-[#141B12]"
                      >
                        Approve
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </section>
      )}
    </DashboardShell>
  );
}