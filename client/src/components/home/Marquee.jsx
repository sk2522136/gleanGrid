// client/src/components/home/Marquee.jsx
const items = [
  'Wheat', 'Basmati Rice', 'Tomatoes', 'Lentils', 'Sindhri Mangoes',
  'Onions', 'Carrots', 'Chickpeas', 'Cotton Seed', 'Sugarcane',
];

export default function Marquee() {
  const row = [...items, ...items];
  return (
    <div className="overflow-hidden border-y border-black/10 bg-[#141B12] py-4">
      <div className="marquee flex gap-10">
        {row.map((t, i) => (
          <span
            key={i}
            className="flex items-center gap-10 font-data text-sm uppercase tracking-widest text-[#F7F9F2]/80"
          >
            {t} <span className="h-1.5 w-1.5 rounded-full bg-[#86EF21]" />
          </span>
        ))}
      </div>
    </div>
  );
}