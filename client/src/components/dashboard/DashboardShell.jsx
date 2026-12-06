import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Store } from 'lucide-react';
import Logo from '../Logo';
import { useAuth } from '../../context/authContext';

export default function DashboardShell({ role, title, subtitle, items, children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#EEF2E6] font-body text-[#141B12] lg:flex">
      <aside className="bg-[#141B12] p-5 text-white lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:shrink-0 lg:p-6 flex flex-col justify-between">
        <div>
          <Logo light />
          <p className="mt-6 hidden font-data text-[11px] uppercase tracking-[0.25em] text-[#86EF21] lg:block">
            {role} workspace
          </p>
          <nav className="mt-4 flex gap-2 overflow-x-auto lg:flex-col lg:gap-1">
            {items.map(({ icon: Icon, label, id }) => (
              <a
                key={id}
                href={`#${id}`}
                className="flex items-center gap-3 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm text-white/70 transition-colors hover:bg-white/10 hover:text-white"
              >
                <Icon className="h-4 w-4" />
                {label}
              </a>
            ))}
          </nav>
        </div>

        <div className="mt-6 hidden lg:block space-y-2 border-t border-white/10 pt-5">
          <Link to="/marketplace" className="flex items-center gap-2 text-sm text-white/70 hover:text-white">
            <Store className="h-4 w-4" /> Marketplace
          </Link>
          <button
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="flex items-center gap-2 text-sm text-red-300 hover:text-red-200"
          >
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 p-5 sm:p-8">
        <header className="mb-8 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-3xl font-semibold sm:text-4xl">{title}</h1>
            <p className="mt-1 text-slate-600">{subtitle}</p>
          </div>
          <span className="rounded-full bg-white px-4 py-2 font-data text-xs hairline">
            {user?.name} · {user?.role}
          </span>
        </header>
        {children}
      </main>
    </div>
  );
}