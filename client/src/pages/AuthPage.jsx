// client/src/pages/authPage.jsx
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check } from 'lucide-react';
import Logo from '../components/Logo';
import { useAuth } from '../context/authContext';

export default function AuthPage({ mode = 'login' }) {
  const isLogin = mode === 'login';
  const [role, setRole] = useState('BUYER');
  const [form, setForm] = useState({ name: '', email: '', password: '', farmName: '', area: '' });
  const [pendingVendor, setPendingVendor] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const { login, register } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (isLogin) {
        const user = await login(form.email, form.password);
        navigate(`/dashboard/${user.role.toLowerCase()}`);
      } else {
        const payload = {
          name: form.name,
          email: form.email,
          password: form.password,
          role,
          ...(role === 'VENDOR' ? { farmName: form.farmName, area: form.area } : {}),
        };
        const user = await register(payload);
        if (role === 'VENDOR') {
          setPendingVendor(true);
        } else {
          navigate(`/dashboard/${user.role.toLowerCase()}`);
        }
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Authentication failed');
    } finally {
      setBusy(false);
    }
  };

  const field = 'mt-1.5 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none focus:ring-2 focus:ring-[#86EF21]';

  return (
    <div className="grid min-h-screen bg-[#F7F9F2] text-[#141B12] lg:grid-cols-2">
      <div className="relative hidden bg-[#141B12] p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <Logo light />
        <div>
          <h2 className="text-5xl font-semibold leading-tight">
            Where every harvest finds a <em className="text-[#86EF21]">trusted</em> buyer.
          </h2>
          <p className="mt-4 max-w-md text-white/60">
            Role-based access for Buyers, Vendors, Verifiers, and Administrators.
          </p>
        </div>
        <p className="font-data text-xs text-white/40">GleanGrid · FarmStack</p>
      </div>

      <div className="flex items-center justify-center px-6 py-12">
        {pendingVendor ? (
          <div className="max-w-sm text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#86EF21]">
              <Check />
            </span>
            <h1 className="mt-5 text-3xl font-semibold">Account created</h1>
            <p className="mt-2 text-slate-600">
              Your vendor account shows as Unverified until a verifier reviews your documents.
            </p>
            <Link
              to="/dashboard/vendor"
              className="mt-6 inline-block rounded-full bg-[#141B12] px-6 py-3 text-white"
            >
              Go to Vendor Dashboard
            </Link>
          </div>
        ) : (
          <form onSubmit={submit} className="w-full max-w-sm">
            <div className="mb-8 lg:hidden"><Logo /></div>
            <h1 className="text-4xl font-semibold">{isLogin ? 'Welcome back' : 'Create your account'}</h1>
            <p className="mt-2 text-slate-600">
              {isLogin ? 'Log in to your workspace.' : 'Vendors and buyers can self-register.'}
            </p>

            {!isLogin && (
              <div className="mt-6 flex gap-2">
                {[['BUYER', 'Buyer'], ['VENDOR', 'Vendor']].map(([v, l]) => (
                  <button
                    type="button"
                    key={v}
                    onClick={() => setRole(v)}
                    className={`flex-1 rounded-full border px-4 py-2 text-sm transition-colors ${
                      role === v ? 'border-[#141B12] bg-[#141B12] text-white' : 'border-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {l}
                  </button>
                ))}
              </div>
            )}

            {!isLogin && (
              <label className="mt-5 block text-sm font-medium">
                Full name
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={field} />
              </label>
            )}

            <label className="mt-5 block text-sm font-medium">
              Email
              <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={field} />
            </label>

            <label className="mt-5 block text-sm font-medium">
              Password
              <input type="password" required minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className={field} />
            </label>

            {!isLogin && role === 'VENDOR' && (
              <>
                <label className="mt-5 block text-sm font-medium">
                  Farm name
                  <input required value={form.farmName} onChange={(e) => setForm({ ...form, farmName: e.target.value })} className={field} />
                </label>
                <label className="mt-5 block text-sm font-medium">
                  Area
                  <input required placeholder="e.g. Hyderabad, Sindh" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} className={field} />
                </label>
              </>
            )}

            {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

            <button
              disabled={busy}
              className="mt-7 w-full rounded-full bg-[#86EF21] py-3.5 font-semibold text-[#141B12] transition-transform hover:scale-[1.02]"
            >
              {busy ? 'Please wait...' : isLogin ? 'Log in' : 'Register'}
            </button>

            <p className="mt-5 text-center text-sm text-slate-600">
              {isLogin ? (
                <>New here? <Link to="/register" className="font-medium text-[#141B12] underline">Register</Link></>
              ) : (
                <>Already registered? <Link to="/login" className="font-medium text-[#141B12] underline">Log in</Link></>
              )}
            </p>
          </form>
        )}
      </div>
    </div>
  );
}