// client/src/components/SiteFooter.jsx
import { Link } from 'react-router-dom';
import Logo from './Logo';

export default function SiteFooter() {
  return (
    <footer className="bg-[#141B12] px-6 py-14 text-[#F7F9F2]">
      <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <Logo light />
          <p className="mt-4 max-w-sm text-sm text-white/60">
            Agricultural produce marketplace and inventory coordination system. Built by Group FarmStack, HITMS Hyderabad.
          </p>
        </div>
        <div className="flex flex-col gap-2 text-sm text-white/70">
          <span className="font-data text-xs uppercase tracking-widest text-[#86EF21]">Explore</span>
          <Link to="/marketplace" className="hover:text-white">Marketplace</Link>
          <a href="/#how" className="hover:text-white">How it works</a>
          <Link to="/register" className="hover:text-white">Register</Link>
        </div>
        <div className="flex flex-col gap-2 text-sm text-white/70">
          <span className="font-data text-xs uppercase tracking-widest text-[#86EF21]">Access</span>
          <Link to="/login" className="hover:text-white">Buyer / Vendor Login</Link>
          <Link to="/login" className="hover:text-white">Verifier / Admin Login</Link>
        </div>
      </div>
      <p className="mx-auto mt-10 max-w-6xl border-t border-white/10 pt-6 font-data text-xs text-white/40">
        GleanGrid · Offline payment at pickup · Open-Meteo 7-day forecast context.
      </p>
    </footer>
  );
}