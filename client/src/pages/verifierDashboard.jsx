import { useEffect, useState } from 'react';
import { ClipboardCheck, ShieldCheck, ShieldX, FileText } from 'lucide-react';
import DashboardShell from '../components/dashboard/DashboardShell';
import StatCard from '../components/dashboard/StatCard';
import VerifiedBadge from '../components/VerifiedBadge';
import axiosClient from '../api/axiosClient';

const items = [
  { icon: ClipboardCheck, label: 'Inspection queue', id: 'queue' },
];

export default function VerifierDashboard() {
  const [queue, setQueue] = useState([]);
  const [notes, setNotes] = useState({});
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

  const handleReview = async (vendorProfileId, status) => {
    try {
      await axiosClient.patch(`/verification/${vendorProfileId}/review`, {
        status,
        note: notes[vendorProfileId] || `Marked ${status.toLowerCase()} by verifier.`,
      });
      setMsg(`Vendor #${vendorProfileId} marked ${status}.`);
      loadQueue();
    } catch (err) {
      setMsg(err.response?.data?.error || 'Review failed');
    }
  };

  const count = (s) => queue.filter((r) => r.verificationStatus === s).length;

  return (
    <DashboardShell role="verifier" title="Inspection queue" subtitle="Review vendor documents and record a decision with a note." items={items}>
      {msg && <div className="mb-4 rounded-2xl bg-[#86EF21]/30 px-4 py-3 text-sm font-medium text-[#141B12]">{msg}</div>}

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard dark icon={ClipboardCheck} label="Awaiting review" value={count('PENDING')} note="Pending documents" />
        <StatCard icon={ShieldCheck} label="Approved vendors" value={count('APPROVED')} note="Verified farms" />
        <StatCard icon={ShieldX} label="Rejected vendors" value={count('REJECTED')} note="With review notes" />
      </div>

      <section id="queue" className="mt-6 space-y-4">
        {queue.length === 0 ? (
          <div className="rounded-3xl bg-white p-8 text-center text-sm text-slate-500 plate">
            No vendor profiles found.
          </div>
        ) : (
          queue.map((r) => (
            <div key={r.id} className="rounded-3xl bg-white p-6 plate">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="text-xl font-semibold">{r.farmName}</h3>
                  <p className="text-sm text-slate-500">
                    {r.user?.name} ({r.user?.email}) · {r.area}
                  </p>
                </div>
                {r.verificationStatus === 'APPROVED' ? (
                  <VerifiedBadge verified />
                ) : r.verificationStatus === 'REJECTED' ? (
                  <span className="rounded-full bg-red-100 px-3 py-1 font-data text-xs text-red-700">Rejected</span>
                ) : (
                  <VerifiedBadge verified={false} />
                )}
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {r.documents?.length > 0 ? (
                  r.documents.map((d) => (
                    <a
                      key={d.id}
                      href={d.filePath}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-1 rounded-full bg-[#EEF2E6] px-3 py-1 font-data text-xs text-[#141B12] hover:underline"
                    >
                      <FileText className="h-3 w-3" /> {d.documentType}
                    </a>
                  ))
                ) : (
                  <span className="text-xs text-slate-400">No documents uploaded yet.</span>
                )}
              </div>

              <textarea
                value={notes[r.id] || ''}
                onChange={(e) => setNotes({ ...notes, [r.id]: e.target.value })}
                placeholder="Add a review note"
                rows={2}
                className="mt-4 w-full rounded-2xl border border-slate-200 bg-[#F7F9F2] p-3 text-sm outline-none focus:ring-2 focus:ring-[#86EF21]"
              />

              <div className="mt-3 flex gap-2">
                <button
                  onClick={() => handleReview(r.id, 'APPROVED')}
                  className="rounded-full bg-[#86EF21] px-5 py-2 text-sm font-semibold text-[#141B12]"
                >
                  Approve
                </button>
                <button
                  onClick={() => handleReview(r.id, 'REJECTED')}
                  className="rounded-full border border-red-300 px-5 py-2 text-sm font-medium text-red-700"
                >
                  Reject
                </button>
              </div>
            </div>
          ))
        )}
      </section>
    </DashboardShell>
  );
}