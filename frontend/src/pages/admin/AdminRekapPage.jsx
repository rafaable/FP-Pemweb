import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Banknote, Calendar, ClipboardList, CreditCard, Scale, Wallet } from 'lucide-react';
import { apiFetch } from '../../utils/api';
import { formatRupiah, formatTanggalWaktu } from '../../utils/format';
import { EmptyState, ErrorBanner, LoadingSpinner } from '../../components/StateViews';
import { StatusBadge, PaymentBadge } from '../../components/StatusBadge';

export function AdminRekapPage() {
  const todayStr = new Date().toISOString().slice(0, 10);
  const monthStr = todayStr.slice(0, 7);

  const [mode, setMode] = useState('daily');
  const [date, setDate] = useState(todayStr);
  const [month, setMonth] = useState(monthStr);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadRekap = async () => {
    try {
      setLoading(true);
      setError('');
      const params = new URLSearchParams({
        mode,
        ...(mode === 'daily' ? { date } : { month }),
      });
      const res = await apiFetch(`/rekap?${params.toString()}`);
      setData(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRekap();
  }, [mode, date, month]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[#0B2B46]">Rekap & Laporan Operasional</h2>
          <p className="text-sm text-slate-500">
            Rekap harian maupun bulanan untuk uang masuk, metode pembayaran, volume cucian, dan
            tunggakan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-xl bg-white border border-slate-200 p-1">
            {[
              { id: 'daily', label: 'Harian' },
              { id: 'monthly', label: 'Bulanan' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={`rounded-lg px-4 py-1.5 text-xs font-bold cursor-pointer ${
                  mode === m.id ? 'bg-[#0B2B46] text-white' : 'text-slate-600'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5">
            <Calendar className="h-4 w-4 text-[#0097A7]" />
            {mode === 'daily' ? (
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="text-sm font-bold text-[#0B2B46] focus:outline-none"
              />
            ) : (
              <input
                type="month"
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                className="text-sm font-bold text-[#0B2B46] focus:outline-none"
              />
            )}
          </div>
        </div>
      </div>

      {error && <ErrorBanner message={error} onRetry={loadRekap} />}

      {loading ? (
        <LoadingSpinner label="Menghitung rekap operasional..." />
      ) : (
        data && (
          <>
            {/* Top Summary Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                  <Wallet className="h-4 w-4 text-[#0097A7]" /> Uang Masuk
                </div>
                <div className="mt-2 text-2xl font-extrabold text-[#0097A7]">
                  {formatRupiah(data.ringkasan.total_uang_masuk)}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                  <ClipboardList className="h-4 w-4 text-[#0B2B46]" /> Order Masuk
                </div>
                <div className="mt-2 text-2xl font-extrabold text-[#0B2B46]">
                  {data.ringkasan.jumlah_order}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                  <Scale className="h-4 w-4 text-[#0097A7]" /> Volume Cucian
                </div>
                <div className="mt-2 text-lg font-extrabold text-[#0B2B46]">
                  {data.ringkasan.total_kiloan_kg} kg · {data.ringkasan.total_satuan_pcs} item
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                  <Banknote className="h-4 w-4 text-rose-500" /> Total Tunggakan
                </div>
                <div className="mt-2 text-2xl font-extrabold text-rose-600">
                  {formatRupiah(data.ringkasan.total_tunggakan)}
                </div>
              </div>
            </div>

            {/* Breakdown Metode Pembayaran */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {['Tunai', 'QRIS', 'Transfer'].map((metode) => (
                <div
                  key={metode}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E6F7F8] text-[#0097A7]">
                      <CreditCard className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-xs font-bold uppercase text-slate-400">Metode</div>
                      <div className="text-base font-extrabold text-[#0B2B46]">{metode}</div>
                    </div>
                  </div>
                  <div className="text-lg font-extrabold text-[#0B2B46]">
                    {formatRupiah(data.ringkasan.metode_totals[metode] || 0)}
                  </div>
                </div>
              ))}
            </div>

            {/* Payments List */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
              <h3 className="text-base font-extrabold text-[#0B2B46]">
                Daftar Pembayaran Masuk ({data.pembayaran_list.length})
              </h3>
              {data.pembayaran_list.length === 0 ? (
                <EmptyState
                  title="Belum ada pembayaran pada periode ini"
                  description="Pembayaran yang dicatat pada periode terpilih akan tampil di sini."
                />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-[#0B2B46] text-left text-white">
                        <th className="rounded-l-lg px-3 py-2.5 font-semibold">Waktu</th>
                        <th className="px-3 py-2.5 font-semibold">Kode Order</th>
                        <th className="px-3 py-2.5 font-semibold">Pelanggan</th>
                        <th className="px-3 py-2.5 font-semibold">Metode</th>
                        <th className="rounded-r-lg px-3 py-2.5 text-right font-semibold">Nominal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {data.pembayaran_list.map((p) => (
                        <tr key={p.id_pembayaran} className="hover:bg-slate-50">
                          <td className="px-3 py-2.5 text-xs text-slate-500">
                            {formatTanggalWaktu(p.tgl_bayar)}
                          </td>
                          <td className="px-3 py-2.5 font-bold text-[#0B2B46]">
                            <Link to={`/admin/order/${p.id_order}`} className="hover:underline">
                              {p.kode_order}
                            </Link>
                          </td>
                          <td className="px-3 py-2.5 text-slate-700">{p.nama_pelanggan}</td>
                          <td className="px-3 py-2.5">
                            <span className="rounded-md bg-[#E6F7F8] px-2.5 py-0.5 text-xs font-bold text-[#0097A7]">
                              {p.metode}
                            </span>
                          </td>
                          <td className="px-3 py-2.5 text-right font-extrabold text-emerald-700">
                            {formatRupiah(p.jumlah_bayar)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Tunggakan List */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
              <h3 className="text-base font-extrabold text-[#0B2B46]">
                Daftar Order Belum Lunas / Tunggakan ({data.tunggakan_list.length})
              </h3>
              {data.tunggakan_list.length === 0 ? (
                <EmptyState
                  title="Tidak ada tunggakan"
                  description="Semua order aktif saat ini sudah lunas."
                />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-[#0B2B46] text-left text-white">
                        <th className="rounded-l-lg px-3 py-2.5 font-semibold">Kode Order</th>
                        <th className="px-3 py-2.5 font-semibold">Pelanggan</th>
                        <th className="px-3 py-2.5 font-semibold">Status Order</th>
                        <th className="px-3 py-2.5 font-semibold">Pembayaran</th>
                        <th className="px-3 py-2.5 font-semibold">Sisa Tagihan</th>
                        <th className="rounded-r-lg px-3 py-2.5 text-right font-semibold">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {data.tunggakan_list.map((o) => (
                        <tr key={o.id_order} className="hover:bg-slate-50">
                          <td className="px-3 py-2.5 font-bold text-[#0B2B46]">{o.kode_order}</td>
                          <td className="px-3 py-2.5 text-slate-700">{o.pelanggan?.nama}</td>
                          <td className="px-3 py-2.5">
                            <StatusBadge status={o.status} />
                          </td>
                          <td className="px-3 py-2.5">
                            <PaymentBadge status={o.status_pembayaran} />
                          </td>
                          <td className="px-3 py-2.5 font-extrabold text-rose-600">
                            {formatRupiah(o.sisa_pembayaran)}
                          </td>
                          <td className="px-3 py-2.5 text-right">
                            <Link
                              to={`/admin/order/${o.id_order}`}
                              className="rounded-lg bg-[#0B2B46] px-3 py-1 text-xs font-bold text-white hover:bg-[#0097A7]"
                            >
                              Tagih / Bayar
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )
      )}
    </div>
  );
}
