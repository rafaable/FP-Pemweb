import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { ChevronDown, LogOut, Menu, User, X } from 'lucide-react';
import { BuihLogo } from '../components/BuihLogo';
import { useAuth } from '../context/AuthContext';

export function CustomerLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const navClass = ({ isActive }) =>
    `text-sm font-semibold transition-colors pb-1 border-b-2 ${
      isActive
        ? 'text-[#0097A7] border-[#0097A7]'
        : 'text-slate-600 border-transparent hover:text-[#0B2B46]'
    }`;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F8FA]">
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200/80 no-print">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <Link to="/app" className="flex items-center">
            <BuihLogo />
          </Link>

          <nav className="hidden md:flex items-center gap-7">
            <NavLink to="/app" end className={navClass}>
              Beranda
            </NavLink>
            <NavLink to="/app/layanan" className={navClass}>
              Layanan
            </NavLink>
            <NavLink to="/app/pesanan" className={navClass}>
              Pesanan Saya
            </NavLink>
            <NavLink to="/app/riwayat" className={navClass}>
              Riwayat
            </NavLink>
            <NavLink to="/app/profil" className={navClass}>
              Profil
            </NavLink>
          </nav>

          <div className="hidden md:block relative">
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="flex items-center gap-2.5 rounded-full border border-slate-200 bg-slate-50 py-1.5 pl-2 pr-3 hover:bg-slate-100 transition"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0B2B46] text-xs font-bold text-white">
                {user?.nama?.charAt(0)?.toUpperCase() || 'P'}
              </div>
              <span className="text-sm font-semibold text-[#0B2B46]">{user?.nama}</span>
              <ChevronDown className="h-4 w-4 text-slate-500" />
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-2 w-48 rounded-xl border border-slate-200 bg-white py-1.5 shadow-lg">
                <Link
                  to="/app/profil"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                >
                  <User className="h-4 w-4" />
                  Profil Saya
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-rose-600 hover:bg-rose-50"
                >
                  <LogOut className="h-4 w-4" />
                  Keluar
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            className="md:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100"
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-2.5">
            <Link to="/app" onClick={() => setMobileOpen(false)} className="block text-sm font-semibold text-[#0B2B46]">
              Beranda
            </Link>
            <Link
              to="/app/layanan"
              onClick={() => setMobileOpen(false)}
              className="block text-sm font-semibold text-slate-600"
            >
              Layanan
            </Link>
            <Link
              to="/app/pesanan"
              onClick={() => setMobileOpen(false)}
              className="block text-sm font-semibold text-slate-600"
            >
              Pesanan Saya
            </Link>
            <Link
              to="/app/riwayat"
              onClick={() => setMobileOpen(false)}
              className="block text-sm font-semibold text-slate-600"
            >
              Riwayat
            </Link>
            <Link
              to="/app/profil"
              onClick={() => setMobileOpen(false)}
              className="block text-sm font-semibold text-slate-600"
            >
              Profil
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="block w-full text-left text-sm font-semibold text-rose-600 pt-2 border-t border-slate-100"
            >
              Keluar
            </button>
          </div>
        )}
      </header>

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <Outlet />
      </main>

      <footer className="bg-gradient-to-r from-[#071E32] via-[#0B2B46] to-[#0B4A62] text-white mt-12 no-print">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
            <div>
              <BuihLogo light />
              <p className="mt-3 text-sm text-slate-300">
                Solusi laundry praktis, bersih, dan tepat waktu untuk keseharianmu.
              </p>
            </div>
            <div>
              <h4 className="text-sm font-bold text-cyan-300">Navigasi</h4>
              <ul className="mt-2.5 space-y-1.5 text-sm text-slate-200">
                <li>
                  <Link to="/app" className="hover:text-white">
                    Beranda
                  </Link>
                </li>
                <li>
                  <Link to="/app/layanan" className="hover:text-white">
                    Layanan
                  </Link>
                </li>
                <li>
                  <Link to="/app/pesanan" className="hover:text-white">
                    Pesanan Saya
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-bold text-cyan-300">Bantuan</h4>
              <ul className="mt-2.5 space-y-1.5 text-sm text-slate-200">
                <li>
                  <Link to="/#faq" className="hover:text-white">
                    FAQ
                  </Link>
                </li>
                <li>
                  <Link to="/#cara-kerja" className="hover:text-white">
                    Cara Pemesanan
                  </Link>
                </li>
                <li>
                  <Link to="/#ketentuan" className="hover:text-white">
                    Syarat & Ketentuan
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-bold text-cyan-300">Kontak</h4>
              <ul className="mt-2.5 space-y-1.5 text-sm text-slate-200">
                <li>Jl. Raya Kaliraya No. 12, Depok</li>
                <li>+62 812-3456-7890</li>
                <li>Senin – Sabtu, 08.00 – 20.00 WIB</li>
              </ul>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
