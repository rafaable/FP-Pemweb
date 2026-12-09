import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Plus, Search } from 'lucide-react';
import { apiFetch } from '../../utils/api';
import { formatRupiah, formatTanggal } from '../../utils/format';
import { StatusBadge, PaymentBadge } from '../../components/StatusBadge';
import { EmptyState, ErrorBanner, LoadingSpinner } from '../../components/StateViews';

export function CustomerOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);

  const loadOrders = async () => {
    try {
      setLoading(true);
      setError('');
      const params = new URLSearchParams({
        search,
        status,
        sort,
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
    loadOrders();
  }, [search, status, sort, page]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0B2B46]">Pesanan Saya</h1>
          <p className="text-sm text-slate-500">
            Pantau seluruh pesanan laundry Anda beserta status pengerjaan dan pembayaran.
          </p>
        </div>
        <Link
          to="/app/order/baru"
          className="inline-flex items-center gap-2 rounded-xl bg-[#FACC15] px-4 py-2.5 text-sm font-extrabold text-[#0B2B46] hover:bg-yellow-300 transition"
        >
          <Plus className="h-4 w-4" />
          Buat Order Baru
        </Link>
      </div>

      {/* Filter Toolbar */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="md:col-span-5 relative">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder="Cari kode order (misal: BUIH-2026...)"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-sm focus:border-[#0097A7] focus:bg-white focus:outline-none"
          />
        </div>
        <div className="md:col-span-4">
          <select
            value={status}
            onChange={(e) => {
              setPage(1);
              setStatus(e.target.value);
            }}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-[#0B2B46] focus:border-[#0097A7] focus:outline-none"
          >
            <option value="all">Semua Status</option>
            <option value="Diterima">Diterima</option>
            <option value="Diproses">Diproses</option>
            <option value="Selesai">Selesai</option>
            <option value="Diambil">Diambil</option>
            <option value="Dibatalkan">Dibatalkan</option>
          </select>
        </div>
        <div className="md:col-span-3">
          <select
            value={sort}
            onChange={(e) => {
              setPage(1);
              setSort(e.target.value);
            }}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-[#0B2B46] focus:border-[#0097A7] focus:outline-none"
          >
            <option value="newest">Terbaru</option>
            <option value="oldest">Terlama</option>
            <option value="total_desc">Total Tertinggi</option>
            <option value="total_asc">Total Terendah</option>
          </select>
        </div>
      </div>

      {error && <ErrorBanner message={error} onRetry={loadOrders} />}

      {loading ? (
        <LoadingSpinner label="Memuat daftar pesanan..." />
      ) : orders.length === 0 ? (
        <EmptyState
          title="Tidak ada pesanan ditemukan"
          description="Coba ubah kata kunci pencarian atau filter status pesanan."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[#0B2B46] text-left text-white">
                  <th className="px-4 py-3 font-semibold">Kode Order</th>
                  <th className="px-4 py-3 font-semibold">Tanggal Masuk</th>
                  <th className="px-4 py-3 font-semibold">Layanan</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Pembayaran</th>
                  <th className="px-4 py-3 font-semibold">Total Tagihan</th>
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
                    <td className="px-4 py-3.5 text-slate-700">
                      {order.detail_orders?.[0]?.layanan?.nama_layanan}
                      {order.detail_orders?.length > 1
                        ? ` (+${order.detail_orders.length - 1})`
                        : ''}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="px-4 py-3.5">
                      <PaymentBadge status={order.status_pembayaran} />
                    </td>
                    <td className="px-4 py-3.5 font-bold text-[#0B2B46]">
                      {formatRupiah(order.total_tagihan)}
                      {order.denda > 0 && (
                        <div className="text-[11px] font-semibold text-rose-600">
                          Termasuk denda {formatRupiah(order.denda)}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <Link
                        to={`/app/pesanan/${order.id_order}`}
                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-[#0B2B46] hover:border-[#0097A7] hover:text-[#0097A7]"
                      >
                        Detail
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3 text-xs text-slate-500">
            <span>
              Menampilkan halaman {pagination.page} dari {pagination.totalPages} ({pagination.total}{' '}
              pesanan)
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
