// client/src/pages/productPage.jsx
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, MapPin, Wheat } from 'lucide-react';
import SiteLayout from '../components/SiteLayout';
import ReservePanel from '../components/ReservePanel';
import ForecastPanel from '../components/ForecastPanel';
import VerifiedBadge from '../components/VerifiedBadge';
import axiosClient from '../api/axiosClient';
import { getProduceImage } from '../utils/produceImage';

export default function ProductPage() {
  const { id } = useParams();
  const [p, setP] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadProduct = () => {
    axiosClient
      .get(`/listings/${id}`)
      .then((res) => setP(res.data.listing))
      .catch(() => setP(null))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadProduct();
  }, [id]);

  if (loading) {
    return (
      <SiteLayout>
        <div className="px-6 py-40 text-center text-slate-500">Loading produce details...</div>
      </SiteLayout>
    );
  }

  if (!p) {
    return (
      <SiteLayout>
        <div className="px-6 py-40 text-center">
          Produce not found.{' '}
          <Link to="/marketplace" className="underline">Back to marketplace</Link>
        </div>
      </SiteLayout>
    );
  }

  return (
    <SiteLayout>
      <div className="mx-auto max-w-6xl px-6 pb-24 pt-28">
        <Link to="/marketplace" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-[#141B12]">
          <ArrowLeft className="h-4 w-4" /> Marketplace
        </Link>

        <div className="mt-6 grid gap-8 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <div className="plate overflow-hidden rounded-[2rem]">
              <img
                src={getProduceImage(p)}
                alt={p.produceType}
                className="aspect-[16/10] w-full object-cover"
              />
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <VerifiedBadge verified={p.isVerified} />
              <span className="font-data text-xs text-slate-500">Grade {p.grade}</span>
            </div>

            <h1 className="mt-3 text-4xl font-semibold sm:text-5xl">{p.produceType}</h1>
            <p className="mt-3 flex flex-wrap items-center gap-4 text-slate-500">
              <span className="flex items-center gap-1"><Wheat className="h-4 w-4" />{p.vendorProfile?.farmName}</span>
              <span className="flex items-center gap-1"><MapPin className="h-4 w-4" />{p.pickupArea}</span>
            </p>

            {!p.isVerified && (
              <p className="mt-4 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900">
                This vendor has not been verified yet.
              </p>
            )}

            <div className="mt-8">
              <ReservePanel p={p} onReserved={loadProduct} />
            </div>
          </div>

          <div className="lg:sticky lg:top-28 lg:self-start">
            <ForecastPanel weather={p.weather} area={p.pickupArea} />
          </div>
        </div>
      </div>
    </SiteLayout>
  );
}