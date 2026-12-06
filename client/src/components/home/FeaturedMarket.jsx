import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Reveal from '../Reveal';
import ProductCard from '../ProductCard';
import axiosClient from '../../api/axiosClient';

export default function FeaturedMarket() {
  const [listings, setListings] = useState([]);

  useEffect(() => {
    axiosClient
      .get('/listings', { params: { limit: 3 } })
      .then((res) => setListings((res.data.listings || []).slice(0, 3)))
      .catch(() => setListings([]));
  }, []);

  return (
    <section id="market" className="mx-auto max-w-6xl px-6 py-24">
      <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-data text-xs uppercase tracking-[0.25em] text-slate-500">
            Harvest exchange
          </p>
          <h2 className="mt-3 text-4xl font-semibold sm:text-5xl">
            Fresh from verified fields
          </h2>
        </div>

        <Link
          to="/marketplace"
          className="group inline-flex items-center gap-2 font-medium text-[#141B12] hover:text-[#3f8a0a] transition-colors"
        >
          View all produce
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>

      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {listings.map((p, i) => (
          <Reveal key={p.id} delay={i * 0.12}>
            <ProductCard p={p} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}