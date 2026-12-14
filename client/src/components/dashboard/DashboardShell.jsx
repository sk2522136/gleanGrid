import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Store, Menu, X, Bell } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Logo from '../Logo';
import { useAuth } from '../../context/authContext';
import axiosClient from '../../api/axiosClient';

export default function DashboardShell({
  role,
  title,
  subtitle,
  items,
  activeTab,
  onTabChange,
  children,
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    if (!user) return;
    const loadNotifs = () => {
      axiosClient
        .get('/notifications')
        .then((res) => setNotifications(res.data.notifications || []))
        .catch(() => {});
    };
    loadNotifs();
    const timer = setInterval(loadNotifs, 20000);
    return () => clearInterval(timer);
  }, [user]);

  const markRead = async (id) => {
    await axiosClient.patch(`/notifications/${id}/read`);
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="min-h-screen bg-[#EEF2E6] font-body text-[#141B12] lg:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:shrink-0 lg:flex-col lg:justify-between bg-[#141B12] p-6 text-white">
        <div>
          <Logo light />
          <p className="mt-6 font-data text-[11px] uppercase tracking-[0.25em] text-[#86EF21]">
            {role} workspace
          </p>

          <nav className="mt-4 flex flex-col gap-1.5">
            {items.map(({ icon: Icon, label, id }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  onClick={() => onTabChange(id)}
                  className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition-all ${
                    active
                      ? 'bg-[#86EF21] text-[#141B12] shadow-sm'
                      : 'text-white/70 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2 border-t border-white/10 pt-5">
          <Link
            to="/marketplace"
            className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-white/70 hover:bg-white/10 hover:text-white transition"
          >
            <Store className="h-4 w-4" /> Marketplace
          </Link>
          <button
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-red-300 hover:bg-red-500/10 hover:text-red-200 transition"
          >
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
      </aside>

      {/* Mobile Top Bar + Hamburger Drawer */}
      <div className="lg:hidden sticky top-0 z-40 px-3 pt-3">
        <div className="flex items-center justify-between rounded-full bg-[#141B12] px-5 py-2.5 text-white shadow-lg">
          <Logo light />
          <div className="flex items-center gap-2">
            <button
              onClick={() => setNotifOpen(!notifOpen)}
              className="relative p-1.5 text-white"
              aria-label="Notifications"
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#86EF21] text-[10px] font-bold text-[#141B12]">
                  {unreadCount}
                </span>
              )}
            </button>
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="p-1.5 text-white"
              aria-label="Menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mt-2 rounded-3xl bg-[#141B12] p-4 text-white shadow-xl space-y-1.5"
            >
              <p className="px-3 pb-1 font-data text-[10px] uppercase tracking-[0.25em] text-[#86EF21]">
                {role} workspace
              </p>
              {items.map(({ icon: Icon, label, id }) => {
                const active = activeTab === id;
                return (
                  <button
                    key={id}
                    onClick={() => {
                      onTabChange(id);
                      setMobileOpen(false);
                    }}
                    className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition ${
                      active ? 'bg-[#86EF21] text-[#141B12]' : 'text-white/80 hover:bg-white/10'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </button>
                );
              })}

              <div className="mt-2 border-t border-white/10 pt-2 flex flex-col gap-1">
                <Link
                  to="/marketplace"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm text-white/80 hover:bg-white/10"
                >
                  <Store className="h-4 w-4" /> Marketplace
                </Link>
                <button
                  onClick={() => {
                    logout();
                    navigate('/login');
                  }}
                  className="flex items-center gap-2 rounded-xl px-3.5 py-2 text-left text-sm text-red-300 hover:bg-red-500/10"
                >
                  <LogOut className="h-4 w-4" /> Sign out
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Main Content */}
      <main className="min-w-0 flex-1 p-4 sm:p-8">
        <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold sm:text-4xl">{title}</h1>
            <p className="mt-1 text-sm text-slate-600">{subtitle}</p>
          </div>

          <div className="relative flex items-center gap-2.5">
            {/* Desktop Bell Notification Button */}
            <button
              onClick={() => setNotifOpen(!notifOpen)}
              className="hidden lg:flex relative h-10 w-10 items-center justify-center rounded-full bg-white text-[#141B12] hairline hover:bg-[#F7F9F2]"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#86EF21] text-[10px] font-bold text-[#141B12]">
                  {unreadCount}
                </span>
              )}
            </button>

            <span className="rounded-full bg-white px-4 py-2 font-data text-xs hairline">
              {user?.name} · {user?.role}
            </span>

            {/* Notification Dropdown */}
            {notifOpen && (
              <div className="absolute right-0 top-12 z-50 w-80 max-w-[90vw] overflow-hidden rounded-2xl bg-white shadow-2xl hairline">
                <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                  <span className="font-data text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Notifications ({unreadCount} unread)
                  </span>
                  <button onClick={() => setNotifOpen(false)} className="text-slate-400 hover:text-slate-700">
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="max-h-72 divide-y divide-slate-100 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="p-4 text-xs text-slate-500">No notifications yet.</div>
                  ) : (
                    notifications.map((n) => (
                      <button
                        key={n.id}
                        onClick={() => markRead(n.id)}
                        className={`block w-full p-3.5 text-left text-xs transition ${
                          n.isRead ? 'text-slate-500' : 'bg-[#86EF21]/15 font-medium text-[#141B12]'
                        }`}
                      >
                        <p>{n.message}</p>
                        <p className="mt-1 font-data text-[10px] text-slate-400">
                          {new Date(n.createdAt).toLocaleString()}
                        </p>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </header>

        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
}