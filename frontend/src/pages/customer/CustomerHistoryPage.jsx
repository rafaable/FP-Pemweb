import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, FileText } from 'lucide-react';
import { apiFetch } from '../../utils/api';
import { formatRupiah, formatTanggal } from '../../utils/format';
import { StatusBadge, PaymentBadge } from '../../components/StatusBadge';
import { EmptyState, ErrorBanner, LoadingSpinner } from '../../components/StateViews';

export function CustomerHistoryPage() {
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [period, setPeriod] = useState('all');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadHistory = async () => {
    try {
      setLoading(true);
      setError('');
      const params = new URLSearchParams({
        status: 'riwayat',
        period,
        page: String(page),
        limit: '8',
      });
      const res = await apiFetch(`/orders?${params.toString()}`);
      setOrders(res.data || []);
      setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, [period, page]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0B2B46]">Riwayat Pesanan</h1>
          <p className="text-sm text-slate-500">
            Daftar pesanan yang sudah diambil atau dibatalkan beserta nota transaksi.
          </p>
        </div>

        <select
          value={period}
          onChange={(e) => {
            setPage(1);
            setPeriod(e.target.value);
          }}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-[#0B2B46] shadow-xs focus:border-[#0097A7] focus:outline-none"
        >
          <option value="all">Semua Periode</option>
          <option value="7d">7 Hari Terakhir</option>
          <option value="30d">30 Hari Terakhir</option>
          <option value="month">Bulan Ini</option>
        </select>
      </div>

      {error && <ErrorBanner message={error} onRetry={loadHistory} />}

      {loading ? (
        <LoadingSpinner label="Memuat riwayat pesanan..." />
      ) : orders.length === 0 ? (
        <EmptyState
          title="Belum ada riwayat pesanan"
          description="Pesanan yang telah Diambil atau Dibatalkan akan muncul di halaman ini."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[#0B2B46] text-left text-white">
                  <th className="px-4 py-3 font-semibold">Kode Order</th>
                  <th className="px-4 py-3 font-semibold">Tanggal Masuk</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Pembayaran</th>
                  <th className="px-4 py-3 font-semibold">Total</th>
                  <th className="px-4 py-3 font-semibold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.map((order) => (
                  <tr key={order.id_order} className="hover:bg-slate-50">
                    <td className="px-4 py-3.5 font-extrabold text-[#0B2B46]">
                      {order.kode_order}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">{formatTanggal(order.tgl_masuk)}</td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="px-4 py-3.5">
                      <PaymentBadge status={order.status_pembayaran} />
                    </td>
                    <td className="px-4 py-3.5 font-bold text-[#0B2B46]">
                      {formatRupiah(order.total_tagihan)}
                    </td>
                    <td className="px-4 py-3.5 text-right space-x-2">
                      <Link
                        to={`/app/pesanan/${order.id_order}`}
                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-[#0B2B46] hover:bg-slate-100"
                      >
                        Detail
                      </Link>
                      <Link
                        to={`/app/riwayat/${order.id_order}/nota`}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#0B2B46] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#0097A7]"
                      >
                        <FileText className="h-3.5 w-3.5" /> Nota
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3 text-xs text-slate-500">
            <span>
              Halaman {pagination.page} dari {pagination.totalPages} ({pagination.total} riwayat)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 font-semibold disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="h-3.5 w-3.5" /> Prev
              </button>
              <button
                type="button"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 font-semibold disabled:opacity-40 cursor-pointer"
              >
                Next <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
