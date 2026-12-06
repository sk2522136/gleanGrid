import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import Logo from './Logo';
import { useAuth } from '../context/authContext';

export default function SiteNav({ overHero = false }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  const dashboardPath =
    user?.role === 'ADMIN'
      ? '/dashboard/admin'
      : user?.role === 'VERIFIER'
      ? '/dashboard/verifier'
      : user?.role === 'VENDOR'
      ? '/dashboard/vendor'
      : '/dashboard/buyer';

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  const light = overHero && !scrolled;
  const link = `text-sm font-medium transition-colors ${
    light ? 'text-white/85 hover:text-white' : 'text-[#141B12]/70 hover:text-[#141B12]'
  }`;

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6">
      <div
        className={`mx-auto flex max-w-6xl items-center justify-between rounded-full px-5 py-2.5 transition-all duration-500 ${
          light ? 'bg-transparent' : 'bg-[#F7F9F2]/85 shadow-lg shadow-black/5 backdrop-blur-xl hairline'
        }`}
      >
        <Logo light={light} />

        <nav className="hidden items-center gap-8 md:flex">
          <Link to="/" className={link}>Home</Link>
          <Link to="/marketplace" className={link}>Marketplace</Link>
          <a href="/#how" className={link}>How it works</a>
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <>
              <Link
                to={dashboardPath}
                className="rounded-full bg-[#86EF21] px-5 py-2 text-sm font-semibold text-[#141B12] transition-transform hover:scale-105"
              >
                Dashboard
              </Link>
              <button
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                className={`rounded-full border px-4 py-2 text-sm font-medium ${
                  light ? 'border-white/40 text-white' : 'border-[#141B12]/30 text-[#141B12]'
                }`}
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className={`rounded-full border px-5 py-2 text-sm font-medium transition-colors ${
                  light ? 'border-[#86EF21] text-white' : 'border-[#141B12]/30 text-[#141B12] hover:border-[#86EF21]'
                }`}
              >
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-full bg-[#86EF21] px-5 py-2 text-sm font-semibold text-[#141B12] transition-transform hover:scale-105"
              >
                Register
              </Link>
            </>
          )}
        </div>

        <button
          onClick={() => setOpen(!open)}
          className={`md:hidden ${light ? 'text-white' : 'text-[#141B12]'}`}
          aria-label="Menu"
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>

      {open && (
        <div
          className="mx-auto mt-2 flex max-w-6xl flex-col gap-3 rounded-3xl bg-[#F7F9F2] p-5 shadow-xl md:hidden"
          onClick={() => setOpen(false)}
        >
          <Link to="/">Home</Link>
          <Link to="/marketplace">Marketplace</Link>
          <a href="/#how">How it works</a>
          {user ? (
            <Link to={dashboardPath} className="rounded-full bg-[#86EF21] px-4 py-2 text-center font-semibold">
              Dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" className=" rounded-full border border-[#86EF21] px-4 py-2 text-center">Login</Link>
              <Link to="/register" className="rounded-full bg-[#86EF21] px-4 py-2 text-center font-semibold">Register</Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}