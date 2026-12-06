export default function StatCard({ icon: Icon, label, value, note, dark = false }) {
  return (
    <div className={`rounded-3xl p-5 plate ${dark ? 'bg-[#141B12] text-white' : 'bg-white'}`}>
      <div className="flex items-center justify-between">
        <p className={`text-sm ${dark ? 'text-white/60' : 'text-slate-500'}`}>{label}</p>
        <span
          className={`flex h-9 w-9 items-center justify-center rounded-xl ${
            dark ? 'bg-[#86EF21] text-[#141B12]' : 'bg-[#86EF21]/30'
          }`}
        >
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <p className="mt-4 font-data text-3xl">{value}</p>
      <p className={`mt-1 text-xs ${dark ? 'text-[#86EF21]' : 'text-slate-500'}`}>{note}</p>
    </div>
  );
}