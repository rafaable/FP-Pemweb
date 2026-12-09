import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Lock, Mail, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ErrorBanner } from '../../components/StateViews';
import { BuihLogo } from '../../components/BuihLogo';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const notice = location.state?.notice || '';
  const redirectFrom = location.state?.from || '';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const loggedUser = await login(email, password);
      if (loggedUser.role === 'KARYAWAN') {
        navigate(redirectFrom.startsWith('/admin') ? redirectFrom : '/admin', { replace: true });
      } else {
        navigate(redirectFrom.startsWith('/app') ? redirectFrom : '/app', { replace: true });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demoEmail, demoPass) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError('');
  };

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-md items-center px-4 py-10">
      <div className="w-full rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-5">
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <BuihLogo />
          </div>
          <h1 className="text-xl font-extrabold text-[#0B2B46] pt-2">Masuk ke BUIH Laundry</h1>
          <p className="text-sm text-slate-500">
            Login untuk pelanggan maupun karyawan menggunakan email dan password.
          </p>
        </div>

        {notice && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-800 text-center">
            {notice}
          </div>
        )}

        <ErrorBanner message={error} />

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
              Email
            </label>
            <div className="relative">
              <Mail className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3.5 py-2.5 text-sm focus:border-[#0097A7] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan password"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3.5 py-2.5 text-sm focus:border-[#0097A7] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-[#0B2B46] py-3 text-sm font-bold text-white hover:bg-[#0097A7] disabled:opacity-60 transition cursor-pointer"
          >
            {submitting ? 'Memproses...' : 'Masuk'}
          </button>
        </form>

        {/* Demo Quick Access */}
        <div className="rounded-xl bg-[#F4F8FA] p-3.5 border border-slate-200/80 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600">
            <Sparkles className="h-3.5 w-3.5 text-[#0097A7]" />
            Akun Demo (Klik untuk isi otomatis)
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => fillDemo('nabila@mail.com', 'pelanggan123')}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0B2B46] hover:border-[#0097A7] cursor-pointer"
            >
              Pelanggan (Nabila)
            </button>
            <button
              type="button"
              onClick={() => fillDemo('rizki@buihlaundry.id', 'karyawan123')}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0B2B46] hover:border-[#0097A7] cursor-pointer"
            >
              Karyawan (Rizki)
            </button>
          </div>
        </div>

        <p className="text-center text-sm text-slate-500">
          Belum punya akun pelanggan?{' '}
          <Link to="/register" className="font-bold text-[#0097A7] hover:underline">
            Daftar di sini
          </Link>
        </p>
      </div>
    </div>
  );
}
