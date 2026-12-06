// client/src/components/ProductCard.jsx
import { Link } from 'react-router-dom';
import { MapPin, ArrowUpRight } from 'lucide-react';
import Sparkline from './Sparkline';
import VerifiedBadge from './VerifiedBadge';
import { getProduceImage } from '../utils/produceImage';

export default function ProductCard({ p }) {
  return (
    <Link to={`/product/${p.id}`} className="group block">
      <div className="plate overflow-hidden rounded-[2rem] bg-white transition-transform duration-500 group-hover:-translate-y-2">
        <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
          <img
            src={getProduceImage(p)}
            alt={p.produceType}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
          <div className="absolute left-4 top-4">
            <VerifiedBadge verified={p.isVerified} />
          </div>
          <span className="absolute right-4 top-4 rounded-full bg-[#141B12] px-3 py-1 font-data text-xs text-[#86EF21]">
            Grade {p.grade}
          </span>
        </div>

        <div className="p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-xl font-semibold">{p.produceType}</h3>
              <p className="mt-1 flex items-center gap-1 text-sm text-slate-500">
                <MapPin className="h-3.5 w-3.5" />
                {p.pickupArea}
              </p>
            </div>
            <ArrowUpRight className="h-5 w-5 text-slate-400 transition-colors group-hover:text-[#141B12]" />
          </div>

          <div className="mt-5 flex items-end justify-between border-t border-dashed border-slate-200 pt-4">
            <div>
              <p className="font-data text-lg font-medium">
                PKR {Number(p.price).toLocaleString('en-US')}
                <span className="text-xs text-slate-500"> / {p.unit}</span>
              </p>
              <p className="font-data text-xs text-slate-500">
                {Number(p.availableQuantity).toLocaleString('en-US')} available
              </p>
            </div>
            <Sparkline />
          </div>
        </div>
      </div>
    </Link>
  );
}