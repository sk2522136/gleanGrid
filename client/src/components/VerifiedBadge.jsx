import { BadgeCheck, ShieldAlert } from 'lucide-react';

export default function VerifiedBadge({ verified }) {
  return verified ? (
    <span className="inline-flex items-center gap-1 rounded-full bg-[#86EF21]/90 px-2.5 py-1 font-data text-[11px] font-medium text-[#141B12]">
      <BadgeCheck className="h-3.5 w-3.5" /> Verified
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 font-data text-[11px] font-medium text-amber-800">
      <ShieldAlert className="h-3.5 w-3.5" /> Unverified
    </span>
  );
}