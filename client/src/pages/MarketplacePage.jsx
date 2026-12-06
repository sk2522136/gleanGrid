// client/src/pages/marketplacePage.jsx
import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import SiteLayout from '../components/SiteLayout';
import ProductCard from '../components/ProductCard';
import Reveal from '../components/Reveal';
import axiosClient from '../api/axiosClient';

export default function MarketplacePage() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [grade, setGrade] = useState('');
  const [pickupArea, setPickupArea] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [minQty, setMinQty] = useState('');

  const fetchListings = async () => {
    setLoading(true);
    try {
      const params = {};
      if (q) params.produceType = q;
      if (grade) params.grade = grade;
      if (pickupArea) params.pickupArea = pickupArea;
      if (maxPrice) params.maxPrice = maxPrice;
      if (minQty) params.minQty = minQty;
      const res = await axiosClient.get('/listings', { params });
      setListings(res.data.listings || []);
    } catch {
      setListings([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchListings();
  }, []);

  return (
    <SiteLayout>
      <div className="mx-auto max-w-6xl px-6 pb-24 pt-32">
        <p className="font-data text-xs uppercase tracking-[0.25em] text-slate-500">Harvest exchange</p>
        <h1 className="mt-3 text-5xl font-semibold sm:text-6xl">Agriculture marketplace</h1>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchListings();
          }}
          className="mt-10 grid gap-3 rounded-3xl bg-white p-4 plate md:grid-cols-6"
        >
          <div className="flex items-center gap-2 rounded-full bg-[#EEF2E6] px-4 py-2.5 md:col-span-2">
            <Search className="h-4 w-4 text-slate-500" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search produce (e.g. Wheat)"
              className="w-full bg-transparent text-sm outline-none"
            />
          </div>
          <input
            value={pickupArea}
            onChange={(e) => setPickupArea(e.target.value)}
            placeholder="Location / Area"
            className="rounded-full bg-[#EEF2E6] px-4 py-2.5 text-sm outline-none"
          />
          <select
            value={grade}
            onChange={(e) => setGrade(e.target.value)}
            className="rounded-full bg-[#EEF2E6] px-4 py-2.5 text-sm outline-none"
          >
            <option value="">Any Grade</option>
            <option value="A">Grade A</option>
            <option value="B">Grade B</option>
            <option value="C">Grade C</option>
          </select>
          <input
            type="number"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="Max PKR"
            className="rounded-full bg-[#EEF2E6] px-4 py-2.5 text-sm outline-none"
          />
          <button
            type="submit"
            className="rounded-full bg-[#141B12] px-5 py-2.5 text-sm font-semibold text-white"
          >
            Filter
          </button>
        </form>

        {loading ? (
          <p className="mt-16 text-center text-slate-500">Loading produce listings...</p>
        ) : listings.length === 0 ? (
          <p className="mt-16 text-center text-slate-500">No produce matches your filters.</p>
        ) : (
          <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {listings.map((p, i) => (
              <Reveal key={p.id} delay={i * 0.06}>
                <ProductCard p={p} />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </SiteLayout>
  );
}