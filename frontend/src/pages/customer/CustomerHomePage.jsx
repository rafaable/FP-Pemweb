import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  CheckCircle2,
  Clock,
  FileText,
  Plus,
  ShoppingBag,
  Wallet,
} from 'lucide-react';
import { apiFetch } from '../../utils/api';
import { formatRupiah, formatTanggal } from '../../utils/format';
import { useAuth } from '../../context/AuthContext';
import { StatusBadge, PaymentBadge } from '../../components/StatusBadge';
import { EmptyState, ErrorBanner, LoadingSpinner } from '../../components/StateViews';

export function CustomerHomePage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await apiFetch('/dashboard/customer');
      setData(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const firstName = user?.nama?.split(' ')[0] || 'Pelanggan';

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="overflow-hidden rounded-2xl bg-gradient-to-r from-[#071E32] via-[#0B2B46] to-[#0B556B] text-white shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-6 p-6 sm:p-8">
          <div className="lg:col-span-5 space-y-3">
            <h1 className="text-3xl font-extrabold tracking-tight">
              Halo, <span className="text-[#22D3EE]">{firstName}!</span>
            </h1>
            <p className="text-sm text-slate-200 leading-relaxed">
              Selamat datang kembali di BUIH. Pantau status pesanan laundry kamu, lihat riwayat,
              dan kelola akun dengan mudah.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/app/order/baru"
                className="inline-flex items-center gap-2 rounded-xl bg-[#FACC15] px-4 py-2.5 text-sm font-extrabold text-[#0B2B46] hover:bg-yellow-300 transition"
              >
                <Plus className="h-4 w-4" />
                Buat Order Baru
              </Link>
              <Link
                to="/app/pesanan"
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/20 transition"
              >
                Lihat Pesanan Saya
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-4 space-y-2.5">
            <div className="flex items-center gap-3 rounded-xl bg-white/10 px-3.5 py-2.5">
              <Clock className="h-4.5 w-4.5 text-[#FACC15]" />
              <div>
                <div className="text-xs font-bold">Pantau Pesanan</div>
                <div className="text-[11px] text-slate-200">Update status progres real-time</div>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl bg-white/10 px-3.5 py-2.5">
              <Bell className="h-4.5 w-4.5 text-cyan-300" />
              <div>
                <div className="text-xs font-bold">Info Cucian Selesai</div>
                <div className="text-[11px] text-slate-200">Pengingat batas pengambilan 7 hari</div>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl bg-white/10 px-3.5 py-2.5">
              <FileText className="h-4.5 w-4.5 text-emerald-300" />
              <div>
                <div className="text-xs font-bold">Riwayat & Nota Lengkap</div>
                <div className="text-[11px] text-slate-200">Semua pesanan & nota tersimpan rapi</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-3 hidden lg:block">
            <img
              src="/images/hero-laundry.jpg"
              alt="BUIH Laundry"
              className="h-40 w-full rounded-xl object-cover border border-white/20"
            />
          </div>
        </div>
      </section>

      {error && <ErrorBanner message={error} onRetry={loadDashboard} />}

      {loading ? (
        <LoadingSpinner label="Memuat ringkasan pesanan Anda..." />
      ) : (
        data && (
          <>
            {/* Ready for pickup notification */}
            {data.ready_for_pickup?.length > 0 && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-cyan-200 bg-[#E6F7F8] p-5 shadow-xs">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-[#0097A7] shadow-xs">
                    <ShoppingBag className="h-6 w-6" />
                  </div>
                  <div>
                    <h2 className="text-base font-extrabold text-[#0B2B46]">Cucian Siap Diambil</h2>
                    <p className="text-xs font-bold text-[#0097A7] mt-0.5">
                      Kode Order: {data.ready_for_pickup[0].kode_order}
                    </p>
                    <p className="text-sm text-slate-600 mt-1">
                      Cucian kamu sudah selesai dan siap diambil. Batas pengambilan tanpa denda:{' '}
                      <strong>{formatTanggal(data.ready_for_pickup[0].batas_pengambilan)}</strong>.
                    </p>
                  </div>
                </div>
                <Link
                  to={`/app/pesanan/${data.ready_for_pickup[0].id_order}`}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B2B46] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#0097A7] transition shrink-0"
                >
                  <FileText className="h-4 w-4" />
                  Lihat Nota
                </Link>
              </div>
            )}

            {/* Status Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Diterima', count: data.status_counts.Diterima, border: 'border-t-[#0B2B46]' },
                { label: 'Diproses', count: data.status_counts.Diproses, border: 'border-t-[#0097A7]' },
                { label: 'Selesai', count: data.status_counts.Selesai, border: 'border-t-[#FACC15]' },
                { label: 'Diambil', count: data.status_counts.Diambil, border: 'border-t-emerald-500' },
              ].map((c) => (
                <div
                  key={c.label}
                  className={`rounded-2xl border border-slate-200 border-t-4 ${c.border} bg-white p-5 text-center shadow-xs`}
                >
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    {c.label}
                  </div>
                  <div className="mt-2 text-3xl font-extrabold text-[#0B2B46]">{c.count}</div>
                </div>
              ))}
            </div>

            {/* Active Orders & Recent Orders */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-extrabold text-[#0B2B46]">Pesanan Aktif</h2>
                    <p className="text-xs text-slate-500">Daftar pesanan kamu yang sedang berjalan.</p>
                  </div>
                  <Link
                    to="/app/pesanan"
                    className="text-xs font-bold text-[#0097A7] hover:underline"
                  >
                    Lihat Semua Pesanan →
                  </Link>
                </div>

                {data.active_orders.length === 0 ? (
                  <EmptyState
                    title="Belum ada pesanan aktif"
                    description="Buat order laundry pertamamu sekarang dengan tarif transparan."
                    action={
                      <Link
                        to="/app/order/baru"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B2B46] px-4 py-2 text-xs font-bold text-white"
                      >
                        <Plus className="h-4 w-4" /> Buat Order Baru
                      </Link>
                    }
                  />
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-[#0B2B46] text-left text-white">
                          <th className="rounded-l-lg px-3 py-2.5 font-semibold">Kode Order</th>
                          <th className="px-3 py-2.5 font-semibold">Layanan</th>
                          <th className="px-3 py-2.5 font-semibold">Status</th>
                          <th className="px-3 py-2.5 font-semibold">Total</th>
                          <th className="rounded-r-lg px-3 py-2.5 font-semibold text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {data.active_orders.map((order) => (
                          <tr key={order.id_order} className="hover:bg-slate-50">
                            <td className="px-3 py-3 font-bold text-[#0B2B46]">
                              {order.kode_order}
                            </td>
                            <td className="px-3 py-3 text-slate-600">
                              {order.detail_orders?.[0]?.layanan?.nama_layanan}
                              {order.detail_orders?.length > 1
                                ? ` (+${order.detail_orders.length - 1} lainnya)`
                                : ''}
                            </td>
                            <td className="px-3 py-3">
                              <StatusBadge status={order.status} />
                            </td>
                            <td className="px-3 py-3 font-bold text-[#0B2B46]">
                              {formatRupiah(order.total_tagihan)}
                            </td>
                            <td className="px-3 py-3 text-right">
                              <Link
                                to={`/app/pesanan/${order.id_order}`}
                                className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-bold text-[#0B2B46] hover:bg-slate-100"
                              >
                                Detail
                              </Link>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* 3 Recent Orders */}
              <div className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
                <div>
                  <h2 className="text-base font-extrabold text-[#0B2B46]">3 Pesanan Terbaru</h2>
                  <p className="text-xs text-slate-500">Ringkasan 3 pesanan terakhir kamu.</p>
                </div>
                {data.recent_orders.length === 0 ? (
                  <p className="text-sm text-slate-500 py-6 text-center">Belum ada pesanan.</p>
                ) : (
                  <div className="space-y-3">
                    {data.recent_orders.map((order) => (
                      <Link
                        key={order.id_order}
                        to={`/app/pesanan/${order.id_order}`}
                        className="flex items-center justify-between rounded-xl border border-slate-100 bg-[#F4F8FA] p-3 hover:border-[#0097A7] transition"
                      >
                        <div>
                          <div className="text-xs font-extrabold text-[#0B2B46]">
                            {order.kode_order}
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            {formatTanggal(order.tgl_masuk)}
                          </div>
                        </div>
                        <StatusBadge status={order.status} />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Payment Summary Footer Card */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
              <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E6F7F8] text-[#0097A7]">
                    <Wallet className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-sm font-extrabold text-[#0B2B46]">Ringkasan Pembayaran</div>
                    <div className="text-xs text-slate-500">Total transaksi bulan ini.</div>
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-xs text-slate-500">Pesanan Bulan Ini</div>
                  <div className="text-lg font-extrabold text-[#0B2B46]">
                    {data.payment_summary.total_pesanan_bulan_ini}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-xs text-slate-500">Total Dibayar</div>
                  <div className="text-lg font-extrabold text-[#0097A7]">
                    {formatRupiah(data.payment_summary.total_dibayar_bulan_ini)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500 mb-1">Status Tagihan</div>
                  {data.payment_summary.total_sisa_tagihan === 0 ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Lunas
                    </span>
                  ) : (
                    <PaymentBadge status={`Sisa ${formatRupiah(data.payment_summary.total_sisa_tagihan)}`} />
                  )}
                </div>
              </div>

              <Link
                to="/app/order/baru"
                className="lg:col-span-4 flex items-center justify-center gap-2 rounded-2xl bg-[#FACC15] p-5 text-base font-extrabold text-[#0B2B46] shadow-xs hover:bg-yellow-300 transition"
              >
                <Plus className="h-5 w-5" />
                Buat Order Baru
              </Link>
            </div>
          </>
        )
      )}
    </div>
  );
}
