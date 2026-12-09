import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  BarChart3,
  CheckCircle2,
  ClipboardList,
  Clock,
  Eye,
  Plus,
  RefreshCw,
  Shirt,
  ShoppingBag,
  Users,
  Wallet,
} from 'lucide-react';
import { apiFetch } from '../../utils/api';
import { formatRupiah } from '../../utils/format';
import { StatusBadge } from '../../components/StatusBadge';
import { ErrorBanner, LoadingSpinner } from '../../components/StateViews';

function SevenDayChart({ data }) {
  if (!data || data.length === 0) return null;
  const maxVal = Math.max(5, ...data.map((d) => d.count));
  const width = 540;
  const height = 180;
  const padX = 36;
  const padY = 24;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const points = data.map((d, idx) => {
    const x = padX + (idx / Math.max(1, data.length - 1)) * innerW;
    const y = padY + innerH - (d.count / maxVal) * innerH;
    return { x, y, ...d };
  });

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${padY + innerH} L ${points[0].x} ${padY + innerH} Z`;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-48 overflow-visible">
      <defs>
        <linearGradient id="buihChartGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0097A7" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#0097A7" stopOpacity="0.02" />
        </linearGradient>
      </defs>
      {[0, 0.5, 1].map((ratio) => {
        const y = padY + innerH - ratio * innerH;
        const val = Math.round(ratio * maxVal);
        return (
          <g key={ratio}>
            <line x1={padX} y1={y} x2={width - padX} y2={y} stroke="#E2E8F0" strokeDasharray="3 3" />
            <text x={padX - 8} y={y + 4} textAnchor="end" className="fill-slate-400 text-[10px]">
              {val}
            </text>
          </g>
        );
      })}
      <path d={areaPath} fill="url(#buihChartGrad)" />
      <path d={linePath} fill="none" stroke="#0097A7" strokeWidth="3" strokeLinecap="round" />
      {points.map((p) => (
        <g key={p.date}>
          <circle cx={p.x} cy={p.y} r="4.5" fill="#fff" stroke="#0097A7" strokeWidth="2.5" />
          <text x={p.x} y={height - 2} textAnchor="middle" className="fill-slate-500 text-[10px]">
            {p.label}
          </text>
          <text x={p.x} y={p.y - 10} textAnchor="middle" className="fill-[#0B2B46] text-[10px] font-bold">
            {p.count}
          </text>
        </g>
      ))}
    </svg>
  );
}

function StatusDonut({ total, counts }) {
  const items = [
    { label: 'Diterima', value: counts.Diterima || 0, color: '#0B2B46' },
    { label: 'Diproses', value: counts.Diproses || 0, color: '#0097A7' },
    { label: 'Selesai', value: counts.Selesai || 0, color: '#22D3EE' },
    { label: 'Diambil', value: counts.Diambil || 0, color: '#CBD5E1' },
  ];
  const sum = items.reduce((a, b) => a + b.value, 0) || 1;
  const r = 46;
  const c = 2 * Math.PI * r;
  let offset = 0;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative flex items-center justify-center">
        <svg width="128" height="128" viewBox="0 0 128 128" className="-rotate-90">
          <circle cx="64" cy="64" r={r} fill="none" stroke="#F1F5F9" strokeWidth="18" />
          {items.map((item) => {
            const len = (item.value / sum) * c;
            const seg = (
              <circle
                key={item.label}
                cx="64"
                cy="64"
                r={r}
                fill="none"
                stroke={item.color}
                strokeWidth="18"
                strokeDasharray={`${len} ${c - len}`}
                strokeDashoffset={-offset}
              />
            );
            offset += len;
            return seg;
          })}
        </svg>
        <div className="absolute text-center">
          <div className="text-2xl font-extrabold text-[#0B2B46]">{total}</div>
          <div className="text-[11px] font-semibold text-slate-400">Order</div>
        </div>
      </div>

      <div className="flex-1 w-full space-y-2 text-xs">
        {items.map((item) => {
          const pct = total > 0 ? Math.round((item.value / total) * 100) : 0;
          return (
            <div key={item.label} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: item.color }} />
                <span className="font-semibold text-slate-700">{item.label}</span>
              </div>
              <span className="font-bold text-[#0B2B46]">
                {item.value} ({pct}%)
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function AdminDashboardPage() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadSummary = async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      setError('');
      const res = await apiFetch('/dashboard/summary');
      setSummary(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSummary(false);
    const interval = setInterval(() => loadSummary(true), 10000);
    return () => clearInterval(interval);
  }, []);

  if (loading && !summary) return <LoadingSpinner label="Memuat dashboard operasional..." />;
  if (error && !summary) return <ErrorBanner message={error} onRetry={() => loadSummary(false)} />;
  if (!summary) return null;

  return (
    <div className="space-y-6">
      {/* Top Welcome + Akses Cepat */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-7 relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#071E32] via-[#0B2B46] to-[#0B556B] text-white p-6 shadow-sm flex items-center justify-between gap-4">
          <div className="space-y-2 z-10 max-w-md">
            <h2 className="text-2xl font-extrabold leading-tight">
              Selamat Datang <br />
              di <span className="text-[#22D3EE]">BUIH Laundry</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-200">
              Kelola order, layanan, pembayaran, dan operasional laundry dengan lebih mudah dan
              efisien.
            </p>
            <div className="pt-1 inline-flex items-center gap-1.5 text-[11px] text-cyan-200">
              <RefreshCw className="h-3 w-3" />
              Auto-refresh setiap 10 detik · Masuk hari ini: {summary.order_masuk_hari_ini} order
            </div>
          </div>
          <img
            src="/images/hero-laundry.jpg"
            alt="BUIH Laundry"
            className="hidden sm:block h-32 w-48 rounded-xl object-cover border border-white/20 shrink-0"
          />
        </div>

        <div className="xl:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="text-sm font-extrabold text-[#0B2B46] mb-3">Akses Cepat</h3>
          <div className="grid grid-cols-4 gap-2.5">
            {[
              { to: '/admin/order/baru', label: 'Buat Order', icon: Plus },
              { to: '/admin/layanan', label: 'Kelola Layanan', icon: Shirt },
              { to: '/admin/pelanggan', label: 'Data Pelanggan', icon: Users },
              { to: '/admin/rekap', label: 'Lihat Laporan', icon: BarChart3 },
            ].map((a) => {
              const Icon = a.icon;
              return (
                <Link
                  key={a.to}
                  to={a.to}
                  className="flex flex-col items-center justify-center rounded-xl border border-slate-100 bg-[#F4F8FA] p-3 text-center hover:border-[#0097A7] hover:bg-[#E6F7F8] transition"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-[#0097A7] shadow-2xs">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="mt-2 text-[11px] font-bold text-[#0B2B46] leading-tight">
                    {a.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* 5 Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs flex items-center gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E6F7F8] text-[#0097A7]">
            <ClipboardList className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500">Total Order</div>
            <div className="text-2xl font-extrabold text-[#0B2B46]">{summary.total_orders}</div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs flex items-center gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500">Diproses</div>
            <div className="text-2xl font-extrabold text-[#0B2B46]">
              {summary.status_counts.Diproses}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs flex items-center gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500">Selesai (Belum Diambil)</div>
            <div className="text-2xl font-extrabold text-[#0B2B46]">
              {summary.belum_diambil_count}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs flex items-center gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
            <ShoppingBag className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500">Diambil</div>
            <div className="text-2xl font-extrabold text-[#0B2B46]">
              {summary.status_counts.Diambil}
            </div>
          </div>
        </div>

        <div className="col-span-2 md:col-span-1 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs flex items-center gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-50 text-[#0097A7]">
            <Wallet className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500">Pendapatan Bulan Ini</div>
            <div className="text-lg font-extrabold text-[#0B2B46]">
              {formatRupiah(summary.pendapatan_bulan_ini)}
            </div>
            <div className="text-[11px] font-semibold text-emerald-600">
              Hari ini: {formatRupiah(summary.pendapatan_hari_ini)}
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="text-base font-extrabold text-[#0B2B46] mb-3">
            Grafik Order 7 Hari Terakhir
          </h3>
          <SevenDayChart data={summary.chart_7_hari} />
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="text-base font-extrabold text-[#0B2B46] mb-4">
            Distribusi Status Order
          </h3>
          <StatusDonut total={summary.total_orders} counts={summary.status_counts} />
        </div>
      </div>

      {/* Bottom: Recent Orders & Important Info */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-extrabold text-[#0B2B46]">Order Terbaru</h3>
            <Link to="/admin/order" className="text-xs font-bold text-[#0097A7] hover:underline">
              Lihat Semua →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[#0B2B46] text-left text-white">
                  <th className="rounded-l-lg px-3 py-2.5 font-semibold">No. Order</th>
                  <th className="px-3 py-2.5 font-semibold">Pelanggan</th>
                  <th className="px-3 py-2.5 font-semibold">Layanan</th>
                  <th className="px-3 py-2.5 font-semibold">Total</th>
                  <th className="px-3 py-2.5 font-semibold">Status</th>
                  <th className="rounded-r-lg px-3 py-2.5 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {summary.recent_orders.map((order) => (
                  <tr key={order.id_order} className="hover:bg-slate-50">
                    <td className="px-3 py-2.5 font-bold text-[#0B2B46]">{order.kode_order}</td>
                    <td className="px-3 py-2.5 text-slate-700">{order.pelanggan?.nama}</td>
                    <td className="px-3 py-2.5 text-slate-600">
                      {order.detail_orders?.[0]?.layanan?.nama_layanan}
                    </td>
                    <td className="px-3 py-2.5 font-bold text-[#0B2B46]">
                      {formatRupiah(order.total_tagihan)}
                    </td>
                    <td className="px-3 py-2.5">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <Link
                        to={`/admin/order/${order.id_order}`}
                        className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:border-[#0097A7] hover:text-[#0097A7]"
                        title="Lihat Detail"
                      >
                        <Eye className="h-4 w-4" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2 text-base font-extrabold text-[#0B2B46]">
            <AlertCircle className="h-5 w-5 text-[#0097A7]" />
            Informasi Penting
          </div>
          <div className="space-y-3 text-sm">
            <div className="rounded-xl bg-[#F4F8FA] p-3">
              <div className="font-bold text-[#0B2B46]">Batas pengambilan</div>
              <div className="text-xs text-slate-500">
                Maksimal 7 hari setelah tanggal selesai. ({summary.overdue_count} order melewati batas)
              </div>
            </div>
            <div className="rounded-xl bg-[#F4F8FA] p-3">
              <div className="font-bold text-[#0B2B46]">Batas kiloan</div>
              <div className="text-xs text-slate-500">Maksimal 50 kg per order (minimal 1 kg).</div>
            </div>
            <div className="rounded-xl bg-[#F4F8FA] p-3">
              <div className="font-bold text-[#0B2B46]">Denda keterlambatan</div>
              <div className="text-xs text-slate-500">
                Berlaku mulai hari ke-8 sebesar Rp2.000/hari (maks 50% subtotal).
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
