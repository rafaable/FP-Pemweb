import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu,
  PlusCircle,
  Search,
  Settings,
  Shirt,
  Users,
  X,
} from 'lucide-react';
import { BuihLogo } from '../components/BuihLogo';
import { useAuth } from '../context/AuthContext';

export function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [quickSearch, setQuickSearch] = useState('');

  const navItems = [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/admin/order', label: 'Order', icon: ClipboardList },
    { to: '/admin/order/baru', label: 'Order Walk-in', icon: PlusCircle },
    { to: '/admin/layanan', label: 'Layanan', icon: Shirt },
    { to: '/admin/pelanggan', label: 'Pelanggan', icon: Users },
    { to: '/admin/rekap', label: 'Rekap & Pembayaran', icon: BarChart3 },
    { to: '/admin/lainnya', label: 'Pengaturan', icon: Settings },
  ];

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (quickSearch.trim()) {
      navigate(`/admin/order?search=${encodeURIComponent(quickSearch.trim())}`);
      setQuickSearch('');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const SidebarContent = () => (
    <div className="flex h-full flex-col justify-between bg-[#08243C] text-white">
      <div>
        <div className="px-5 py-5 border-b border-white/10">
          <Link to="/admin" onClick={() => setSidebarOpen(false)}>
            <BuihLogo light subtitle="Laundry" />
          </Link>
        </div>

        <div className="px-4 pt-5 pb-2">
          <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Menu Admin
          </p>
        </div>

        <nav className="space-y-1 px-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                    isActive
                      ? 'bg-gradient-to-r from-[#0097A7] to-[#06B6D4] text-white shadow-sm'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                <Icon className="h-4.5 w-4.5 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Subtle washing machine illustration & logout at bottom */}
      <div className="p-4 space-y-3 border-t border-white/10">
        <div className="hidden lg:flex items-center justify-center opacity-25 py-2">
          <svg viewBox="0 0 80 64" className="h-16 w-20" fill="none" stroke="currentColor" strokeWidth="1.8">
            <rect x="28" y="8" width="44" height="50" rx="5" />
            <line x1="28" y1="20" x2="72" y2="20" />
            <circle cx="50" cy="39" r="12" />
            <circle cx="50" cy="39" r="7" />
            <circle cx="36" cy="14" r="1.5" fill="currentColor" />
            <circle cx="42" cy="14" r="1.5" fill="currentColor" />
            <path d="M6 34h18l-2 22H8L6 34Z" />
          </svg>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-xl bg-white/5 px-3.5 py-2.5 text-sm font-semibold text-rose-300 hover:bg-rose-500/20 hover:text-rose-200 transition"
        >
          <LogOut className="h-4 w-4" />
          <span>Keluar</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F4F8FA]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <div className="relative w-64 max-w-[80vw] h-full z-10">
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="absolute right-3 top-4 text-white/70 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 py-3 sm:px-6">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <h1 className="text-lg font-extrabold text-[#0B2B46] leading-tight">
                  Panel Operasional
                </h1>
                <p className="text-xs text-slate-500 hidden sm:block">
                  Kelola seluruh operasional BUIH Laundry.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <form onSubmit={handleSearchSubmit} className="hidden md:flex items-center relative">
                <Search className="h-4 w-4 text-slate-400 absolute left-3" />
                <input
                  type="text"
                  value={quickSearch}
                  onChange={(e) => setQuickSearch(e.target.value)}
                  placeholder="Cari kode order / pelanggan..."
                  className="w-64 rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-1.5 text-sm focus:border-[#0097A7] focus:bg-white focus:outline-none"
                />
              </form>

              <Link
                to="/admin/order?status=Selesai"
                className="relative rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
                title="Lihat order siap diambil"
              >
                <Bell className="h-4.5 w-4.5" />
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[#0097A7]" />
              </Link>

              <div className="flex items-center gap-2.5 pl-2 border-l border-slate-200">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0B2B46] text-xs font-bold text-white">
                  {user?.nama?.charAt(0)?.toUpperCase() || 'K'}
                </div>
                <div className="hidden sm:block leading-tight">
                  <div className="text-sm font-bold text-[#0B2B46]">{user?.nama}</div>
                  <div className="text-[11px] font-medium text-slate-500">
                    {user?.jabatan || 'Karyawan'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
