// client/src/components/home/TrustSection.jsx
import { Link } from 'react-router-dom';
import { BadgeCheck } from 'lucide-react';
import Reveal from '../Reveal';

const stats = [
  ['Verified', 'Vendor badges'],
  ['4 Roles', 'Scoped workspaces'],
  ['0', 'Oversold orders'],
  ['7 days', 'Farm forecast'],
];

export default function TrustSection() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-24">
      <Reveal>
        <div className="grid items-center gap-10 overflow-hidden rounded-[2.5rem] bg-[#141B12] p-8 text-[#F7F9F2] md:grid-cols-[auto_1fr] md:p-14">
          <div className="mx-auto" style={{ perspective: 800 }}>
            <div className="coin flex h-40 w-40 items-center justify-center rounded-full border-4 border-[#86EF21] bg-gradient-to-br from-[#86EF21] to-[#3f8a0a] text-[#141B12] shadow-[0_0_60px_#86EF2160]">
              <BadgeCheck className="h-20 w-20" />
            </div>
          </div>
          <div>
            <p className="font-data text-xs uppercase tracking-[0.25em] text-[#86EF21]">Coin of quality</p>
            <h2 className="mt-3 text-3xl font-semibold sm:text-4xl">
              Every vendor is checked before they sell.
            </h2>
            <p className="mt-4 max-w-xl text-white/70">
              Unverified vendors and their listings are clearly marked until a verifier reviews their documents.
            </p>
            <div className="mt-8 grid grid-cols-2 gap-6 sm:grid-cols-4">
              {stats.map(([n, l]) => (
                <div key={l}>
                  <p className="font-data text-2xl text-[#86EF21]">{n}</p>
                  <p className="text-sm text-white/60">{l}</p>
                </div>
              ))}
            </div>
            <Link
              to="/register"
              className="mt-8 inline-block rounded-full bg-[#86EF21] px-7 py-3 font-semibold text-[#141B12] transition-transform hover:scale-105"
            >
              Join GleanGrid
            </Link>
          </div>
        </div>
      </Reveal>
    </section>
  );
}