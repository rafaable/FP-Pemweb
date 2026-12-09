import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Menu, X, MapPin, Phone, Clock } from 'lucide-react';
import { BuihLogo } from '../components/BuihLogo';
import { useAuth } from '../context/AuthContext';

export function PublicLayout() {
  const { user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navClass = ({ isActive }) =>
    `text-sm font-semibold transition-colors pb-1 border-b-2 ${
      isActive
        ? 'text-[#0097A7] border-[#0097A7]'
        : 'text-slate-600 border-transparent hover:text-[#0B2B46]'
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F8FA]">
      {/* Navbar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200/80">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center">
            <BuihLogo subtitle="Laundry & Dry Cleaning" />
          </Link>

          <nav className="hidden md:flex items-center gap-8">
            <NavLink to="/" end className={navClass}>
              Beranda
            </NavLink>
            <NavLink to="/layanan" className={navClass}>
              Layanan
            </NavLink>
            <a
              href="/#tentang-kami"
              className="text-sm font-semibold text-slate-600 hover:text-[#0B2B46] pb-1 border-b-2 border-transparent"
            >
              Tentang Kami
            </a>
            <a
              href="/#hubungi-kami"
              className="text-sm font-semibold text-slate-600 hover:text-[#0B2B46] pb-1 border-b-2 border-transparent"
            >
              Hubungi Kami
            </a>
          </nav>

          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <Link
                to={user.role === 'KARYAWAN' ? '/admin' : '/app'}
                className="rounded-lg bg-[#0B2B46] px-4 py-2 text-sm font-semibold text-white hover:bg-[#071E32] transition"
              >
                {user.role === 'KARYAWAN' ? 'Panel Admin' : 'Portal Pelanggan'}
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-lg bg-[#0B2B46] px-5 py-2 text-sm font-semibold text-white hover:bg-[#071E32] transition"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="rounded-lg border border-slate-300 bg-white px-5 py-2 text-sm font-semibold text-[#0B2B46] hover:bg-slate-50 transition"
                >
                  Daftar
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="md:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3">
            <Link to="/" onClick={() => setMobileOpen(false)} className="block text-sm font-semibold text-[#0B2B46]">
              Beranda
            </Link>
            <Link
              to="/layanan"
              onClick={() => setMobileOpen(false)}
              className="block text-sm font-semibold text-slate-600"
            >
              Layanan
            </Link>
            <a
              href="/#tentang-kami"
              onClick={() => setMobileOpen(false)}
              className="block text-sm font-semibold text-slate-600"
            >
              Tentang Kami
            </a>
            <div className="pt-2 flex gap-2">
              {user ? (
                <Link
                  to={user.role === 'KARYAWAN' ? '/admin' : '/app'}
                  className="w-full text-center rounded-lg bg-[#0B2B46] px-4 py-2 text-sm font-semibold text-white"
                >
                  Buka Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="flex-1 text-center rounded-lg bg-[#0B2B46] px-4 py-2 text-sm font-semibold text-white"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    className="flex-1 text-center rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-[#0B2B46]"
                  >
                    Daftar
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer matching mockup */}
      <footer className="bg-gradient-to-r from-[#071E32] via-[#0B2B46] to-[#0B4A62] text-white mt-12">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
            <div>
              <BuihLogo light />
              <p className="mt-3 text-sm text-slate-300 leading-relaxed">
                Solusi laundry praktis, bersih, dan tepat waktu untuk keseharianmu.
              </p>
            </div>
            <div>
              <h4 className="text-sm font-bold uppercase tracking-wider text-cyan-300">Navigasi</h4>
              <ul className="mt-3 space-y-2 text-sm text-slate-200">
                <li>
                  <Link to="/" className="hover:text-white">
                    Beranda
                  </Link>
                </li>
                <li>
                  <Link to="/layanan" className="hover:text-white">
                    Layanan
                  </Link>
                </li>
                <li>
                  <a href="/#tentang-kami" className="hover:text-white">
                    Tentang Kami
                  </a>
                </li>
                <li>
                  <a href="/#faq" className="hover:text-white">
                    FAQ
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-bold uppercase tracking-wider text-cyan-300">Layanan</h4>
              <ul className="mt-3 space-y-2 text-sm text-slate-200">
                <li>
                  <Link to="/layanan?tipe=Kiloan" className="hover:text-white">
                    Kiloan (Reguler & Express)
                  </Link>
                </li>
                <li>
                  <Link to="/layanan?tipe=Satuan" className="hover:text-white">
                    Satuan (Jas, Bedcover, dll)
                  </Link>
                </li>
                <li>
                  <a href="/#cara-kerja" className="hover:text-white">
                    Antar di Tempat & Antar-Jemput
                  </a>
                </li>
              </ul>
            </div>
            <div id="hubungi-kami">
              <h4 className="text-sm font-bold uppercase tracking-wider text-cyan-300">Kontak</h4>
              <ul className="mt-3 space-y-2.5 text-sm text-slate-200">
                <li className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 mt-0.5 shrink-0 text-cyan-300" />
                  <span>Jl. Raya Kaliraya No. 12, Kec. Beji, Kota Depok</span>
                </li>
                <li className="flex items-center gap-2">
                  <Phone className="h-4 w-4 shrink-0 text-cyan-300" />
                  <span>+62 812-3456-7890</span>
                </li>
                <li className="flex items-center gap-2">
                  <Clock className="h-4 w-4 shrink-0 text-cyan-300" />
                  <span>Senin – Sabtu, 08.00 – 20.00 WIB</span>
                </li>
              </ul>
            </div>
          </div>
          <div className="mt-8 border-t border-white/10 pt-5 text-center text-xs text-slate-400">
            &copy; {new Date().getFullYear()} BUIH Laundry. Sistem Informasi Manajemen Laundry.
          </div>
        </div>
      </footer>
    </div>
  );
}
