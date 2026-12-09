import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Info, Search, Sparkles } from 'lucide-react';
import { apiFetch } from '../../utils/api';
import { formatRupiah } from '../../utils/format';
import { useAuth } from '../../context/AuthContext';
import { EmptyState, ErrorBanner, LoadingSpinner } from '../../components/StateViews';

export function PublicServicesPage({ isCustomerPortal = false }) {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const initialTipe = searchParams.get('tipe') || 'Kiloan';

  const [tipe, setTipe] = useState(['Kiloan', 'Satuan'].includes(initialTipe) ? initialTipe : 'Kiloan');
  const [paket, setPaket] = useState('Reguler');
  const [search, setSearch] = useState('');
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchServices = async () => {
    try {
      setLoading(true);
      setError('');
      const params = new URLSearchParams();
      params.set('tipe_layanan', tipe);
      params.set('paket', paket);
      if (search.trim()) params.set('search', search.trim());
      const res = await apiFetch(`/layanan?${params.toString()}`);
      setServices(res.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, [tipe, paket, search]);

  return (
    <div className={isCustomerPortal ? 'space-y-6' : 'mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6'}>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0B2B46]">Daftar Layanan & Tarif</h1>
          <p className="text-sm text-slate-500">
            Pilih tipe layanan Kiloan atau Satuan dengan pilihan paket Reguler maupun Express.
          </p>
        </div>
        {user?.role === 'PELANGGAN' ? (
          <Link
            to="/app/order/baru"
            className="inline-flex items-center gap-2 rounded-xl bg-[#FACC15] px-5 py-2.5 text-sm font-extrabold text-[#0B2B46] shadow-sm hover:bg-yellow-300 transition self-start"
          >
            <Sparkles className="h-4 w-4" />
            Buat Order Sekarang
          </Link>
        ) : !user ? (
          <Link
            to="/login"
            state={{ from: '/app/order/baru', notice: 'Kamu harus login terlebih dahulu^^' }}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0B2B46] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#071E32] transition self-start"
          >
            Login untuk Pesan
          </Link>
        ) : null}
      </div>

      {/* Info Rule Banner */}
      <div className="flex items-start gap-3 rounded-2xl border border-cyan-200 bg-[#E6F7F8] px-4 py-3 text-sm text-[#0B2B46]">
        <Info className="h-5 w-5 shrink-0 text-[#0097A7] mt-0.5" />
        <div>
          <strong>Ketentuan Order Kiloan:</strong> Minimal pencucian <strong>1 kg</strong> dan total
          berat seluruh layanan kiloan dalam satu order maksimal <strong>50 kg</strong>. Layanan
          satuan dihitung per item tanpa batas berat.
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-3">
          {/* Tab Tipe */}
          <div className="inline-flex rounded-xl bg-slate-100 p-1">
            {['Kiloan', 'Satuan'].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTipe(t)}
                className={`rounded-lg px-4 py-1.5 text-sm font-bold transition cursor-pointer ${
                  tipe === t ? 'bg-[#0B2B46] text-white shadow-xs' : 'text-slate-600 hover:text-[#0B2B46]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {/* Toggle Reguler / Express */}
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
            {['Reguler', 'Express'].map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPaket(p)}
                className={`rounded-lg px-4 py-1.5 text-sm font-bold transition cursor-pointer ${
                  paket === p
                    ? 'bg-[#0097A7] text-white shadow-xs'
                    : 'text-slate-600 hover:text-[#0B2B46]'
                }`}
              >
                {p === 'Express' ? '⚡ Express' : 'Reguler'}
              </button>
            ))}
          </div>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama layanan..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-sm focus:border-[#0097A7] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {error && <ErrorBanner message={error} onRetry={fetchServices} />}

      {loading ? (
        <LoadingSpinner label="Memuat daftar layanan..." />
      ) : services.length === 0 ? (
        <EmptyState
          title="Layanan tidak ditemukan"
          description="Coba ubah kata kunci pencarian atau filter tipe/paket layanan."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[#0B2B46] text-left text-white">
                  <th className="px-5 py-3.5 font-semibold">Nama Layanan</th>
                  <th className="px-5 py-3.5 font-semibold">Tipe</th>
                  <th className="px-5 py-3.5 font-semibold">Paket</th>
                  <th className="px-5 py-3.5 font-semibold">Harga</th>
                  <th className="px-5 py-3.5 font-semibold">Estimasi Pengerjaan</th>
                  {isCustomerPortal && <th className="px-5 py-3.5 font-semibold text-right">Aksi</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {services.map((s) => (
                  <tr key={s.id_layanan} className="hover:bg-slate-50/80 transition">
                    <td className="px-5 py-3.5 font-bold text-[#0B2B46]">{s.nama_layanan}</td>
                    <td className="px-5 py-3.5">
                      <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                        {s.tipe_layanan}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          s.paket === 'Express'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-cyan-100 text-cyan-800'
                        }`}
                      >
                        {s.paket}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-extrabold text-[#0097A7]">
                      {formatRupiah(s.harga_satuan)} / {s.satuan}
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{s.estimasi_teks}</td>
                    {isCustomerPortal && (
                      <td className="px-5 py-3.5 text-right">
                        <Link
                          to={`/app/order/baru?layanan=${s.id_layanan}`}
                          className="inline-flex items-center rounded-lg bg-[#0B2B46] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#0097A7] transition"
                        >
                          Pesan
                        </Link>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
