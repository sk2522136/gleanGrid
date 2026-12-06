// client/src/components/ReservePanel.jsx
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Sprout } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { LogoMark } from './Logo';
import axiosClient from '../api/axiosClient';
import { useAuth } from '../context/authContext';

export default function ReservePanel({ p, onReserved }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const avail = p.availableQuantity;

  const [qty, setQty] = useState(Math.min(10, Math.max(1, avail)));
  const [state, setState] = useState('idle'); // idle | sowing | done
  const [error, setError] = useState('');
  const [createdOrder, setCreatedOrder] = useState(null);

  const tooMuch = qty > avail || qty < 1;

  const startReserve = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (user.role !== 'BUYER') {
      setError('Only Buyer accounts can place orders.');
      return;
    }
    setError('');
    setState('sowing');
    try {
      const res = await axiosClient.post('/orders', {
        listingId: p.id,
        quantity: Number(qty),
      });
      setCreatedOrder(res.data.order);
      setState('done');
      if (onReserved) onReserved();
    } catch (err) {
      setError(err.response?.data?.error || 'Reservation failed.');
      setState('idle');
    }
  };

  if (state === 'done' && createdOrder) {
    return (
      <div className="plate rounded-[2rem] bg-white p-8">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#86EF21]">
          <Check />
        </span>
        <h3 className="mt-5 text-3xl font-semibold">Reservation placed</h3>
        <p className="mt-2 text-slate-600">
          Order #{createdOrder.id} for {qty} {p.unit} of {p.produceType} is held for you. Once the vendor accepts, you can book your pickup slot.
        </p>
        <dl className="mt-6 space-y-2 font-data text-sm">
          <div className="flex justify-between">
            <dt>Total (pay at pickup)</dt>
            <dd>PKR {(qty * p.price).toLocaleString('en-US')}</dd>
          </div>
          <div className="flex justify-between">
            <dt>Ledger entry</dt>
            <dd>RESERVE −{qty}</dd>
          </div>
        </dl>
        <Link
          to="/dashboard/buyer"
          className="mt-7 inline-block rounded-full bg-[#141B12] px-6 py-3 font-medium text-white"
        >
          Go to my orders
        </Link>
      </div>
    );
  }

  return (
    <div className="plate rounded-[2rem] bg-white p-8">
      <div className="flex items-center justify-between">
        <p className="font-data text-xs uppercase tracking-[0.25em] text-slate-500">
          Reservation engine
        </p>
        {state === 'sowing' && <LogoMark pulse className="h-8 w-8" />}
      </div>

      <div className="mt-5 grid grid-cols-3 gap-3">
        {[
          ['Grade', p.grade],
          ['Available', avail.toLocaleString('en-US')],
          ['Harvest', new Date(p.harvestDate).toLocaleDateString()],
        ].map(([k, v]) => (
          <div key={k} className="rounded-2xl bg-[#EEF2E6] p-3">
            <p className="text-xs text-slate-500">{k}</p>
            <p className="font-data text-sm font-medium">{v}</p>
          </div>
        ))}
      </div>

      <label className="mt-6 block text-sm font-medium">Quantity ({p.unit})</label>
      <input
        type="number"
        value={qty}
        min={1}
        onChange={(e) => setQty(Number(e.target.value))}
        className="mt-2 w-full rounded-2xl border border-slate-200 bg-[#F7F9F2] px-4 py-3 font-data text-lg outline-none focus:ring-2 focus:ring-[#86EF21]"
      />

      {tooMuch && (
        <p className="mt-2 text-sm text-red-600">
          Quantity must be between 1 and {avail}. Reservations above stock are rejected.
        </p>
      )}
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

      <div className="mt-6 flex items-end justify-between">
        <span className="text-sm text-slate-500">Estimated total</span>
        <span className="font-data text-2xl">
          PKR {(Math.max(qty, 0) * p.price).toLocaleString('en-US')}
        </span>
      </div>

      <button
        disabled={tooMuch || state === 'sowing' || avail <= 0}
        onClick={startReserve}
        className="relative mt-5 flex w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-[#141B12] py-4 font-semibold text-white transition-transform hover:scale-[1.01] disabled:opacity-50"
      >
        {state === 'sowing' && (
          <motion.span
            className="absolute inset-y-0 left-0 bg-[#3f8a0a]"
            initial={{ width: 0 }}
            animate={{ width: '100%' }}
            transition={{ duration: 1.2, ease: 'easeInOut' }}
          />
        )}
        <span className="relative flex items-center gap-2">
          <Sprout className="h-4 w-4 text-[#86EF21]" />
          {state === 'sowing' ? 'Reserving stock…' : 'Reserve now'}
        </span>
      </button>
    </div>
  );
}