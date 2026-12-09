import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  Plus,
  Search,
} from 'lucide-react';
import { apiFetch } from '../../utils/api';
import { formatRupiah, formatTanggal, formatWhatsAppUrl } from '../../utils/format';
import { StatusBadge, PaymentBadge } from '../../components/StatusBadge';
import { EmptyState, ErrorBanner, LoadingSpinner } from '../../components/StateViews';

const STATUS_TABS = ['all', 'Diterima', 'Diproses', 'Selesai', 'Diambil', 'Dibatalkan'];

export function AdminOrdersPage() {
  const [searchParams] = useSearchParams();
  const [orders, setOrders] = useState([]);
  const [statusCounts, setStatusCounts] = useState({});
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [status, setStatus] = useState(searchParams.get('status') || 'all');
  const [paymentStatus, setPaymentStatus] = useState('all');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);

  const loadOrders = async () => {
    try {
      setLoading(true);
      setError('');
      const params = new URLSearchParams({
        search,
        status,
        payment_status: paymentStatus,
        sort,
        page: String(page),
        limit: '10',
      });
      const res = await apiFetch(`/orders?${params.toString()}`);
      setOrders(res.data || []);
      setStatusCounts(res.status_counts || {});
      setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [search, status, paymentStatus, sort, page]);

  const totalAll = Object.values(statusCounts).reduce((a, b) => a + b, 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[#0B2B46]">Daftar Order</h2>
          <p className="text-sm text-slate-500">
            Kelola status pengerjaan, penimbangan, pembayaran, dan pengingat pengambilan cucian.
          </p>
        </div>
        <Link
          to="/admin/order/baru"
          className="inline-flex items-center gap-2 rounded-xl bg-[#0B2B46] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#0097A7] transition"
        >
          <Plus className="h-4 w-4" />
          Order Walk-in Baru
        </Link>
      </div>

      {/* Status Tabs */}
      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((tab) => {
          const count = tab === 'all' ? totalAll : statusCounts[tab] || 0;
          const active = status === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => {
                setPage(1);
                setStatus(tab);
              }}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                active
                  ? 'bg-[#0B2B46] text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-600 hover:border-[#0097A7]'
              }`}
            >
              {tab === 'all' ? 'Semua' : tab} ({count})
            </button>
          );
        })}
      </div>

      {/* Filter Bar */}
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
            placeholder="Cari kode order atau nama pelanggan..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-sm focus:border-[#0097A7] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="md:col-span-4">
          <select
            value={paymentStatus}
            onChange={(e) => {
              setPage(1);
              setPaymentStatus(e.target.value);
            }}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-[#0B2B46] focus:border-[#0097A7] focus:outline-none"
          >
            <option value="all">Semua Status Pembayaran</option>
            <option value="Belum Lunas">Belum Lunas (Belum Bayar / Sebagian)</option>
            <option value="Belum Bayar">Belum Bayar</option>
            <option value="Sebagian">Sebagian</option>
            <option value="Lunas">Lunas</option>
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
        <LoadingSpinner label="Memuat daftar order..." />
      ) : orders.length === 0 ? (
        <EmptyState
          title="Tidak ada order yang cocok"
          description="Coba ubah filter status, pembayaran, atau kata kunci pencarian."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[#0B2B46] text-left text-white">
                  <th className="px-4 py-3 font-semibold">Kode Order</th>
                  <th className="px-4 py-3 font-semibold">Pelanggan</th>
                  <th className="px-4 py-3 font-semibold">Tanggal Masuk</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Pembayaran</th>
                  <th className="px-4 py-3 font-semibold">Tagihan / Sisa</th>
                  <th className="px-4 py-3 font-semibold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.map((order) => (
                  <tr key={order.id_order} className="hover:bg-slate-50">
                    <td className="px-4 py-3.5">
                      <div className="font-extrabold text-[#0B2B46]">{order.kode_order}</div>
                      {order.status === 'Selesai' && order.hari_terlambat > 0 && (
                        <span className="mt-1 inline-flex items-center gap-1 rounded-md bg-rose-100 px-2 py-0.5 text-[11px] font-bold text-rose-700">
                          <AlertTriangle className="h-3 w-3" />
                          Telat {order.hari_terlambat} hari (Denda {formatRupiah(order.denda)})
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-bold text-[#0B2B46]">{order.pelanggan?.nama}</div>
                      <div className="text-xs text-slate-400">{order.pelanggan?.no_hp}</div>
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">{formatTanggal(order.tgl_masuk)}</td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="px-4 py-3.5">
                      <PaymentBadge status={order.status_pembayaran} />
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-bold text-[#0B2B46]">
                        {formatRupiah(order.total_tagihan)}
                      </div>
                      {order.sisa_pembayaran > 0 && order.status !== 'Dibatalkan' && (
                        <div className="text-xs font-semibold text-rose-600">
                          Sisa: {formatRupiah(order.sisa_pembayaran)}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-right space-x-2 whitespace-nowrap">
                      {order.status === 'Selesai' && order.pelanggan?.no_hp && (
                        <a
                          href={formatWhatsAppUrl(
                            order.pelanggan.no_hp,
                            `Halo ${order.pelanggan.nama}, cucian BUIH Laundry Anda dengan kode ${order.kode_order} sudah selesai dan siap diambil. Total tagihan: ${formatRupiah(order.total_tagihan)}.`
                          )}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
                          title="Kirim pengingat WhatsApp"
                        >
                          <MessageCircle className="h-3.5 w-3.5" /> WA
                        </a>
                      )}
                      <Link
                        to={`/admin/order/${order.id_order}`}
                        className="inline-flex items-center rounded-lg bg-[#0B2B46] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#0097A7]"
                      >
                        Kelola
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3 text-xs text-slate-500">
            <span>
              Halaman {pagination.page} dari {pagination.totalPages} ({pagination.total} order)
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
