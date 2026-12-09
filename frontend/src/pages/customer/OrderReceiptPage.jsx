import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { ArrowLeft, Printer } from 'lucide-react';
import { apiFetch } from '../../utils/api';
import { formatRupiah, formatTanggalWaktu } from '../../utils/format';
import { StatusBadge, PaymentBadge } from '../../components/StatusBadge';
import { ErrorBanner, LoadingSpinner } from '../../components/StateViews';
import { BuihLogo } from '../../components/BuihLogo';

export function OrderReceiptPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const res = await apiFetch(`/orders/${id}`);
        setOrder(res.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  if (loading) return <LoadingSpinner label="Menyiapkan nota..." />;
  if (error) return <ErrorBanner message={error} />;
  if (!order) return null;

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="flex items-center justify-between no-print">
        <Link
          to={`/app/pesanan/${order.id_order}`}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0B2B46] hover:text-[#0097A7]"
        >
          <ArrowLeft className="h-4 w-4" /> Kembali ke Detail Pesanan
        </Link>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-xl bg-[#0B2B46] px-4 py-2 text-sm font-bold text-white hover:bg-[#0097A7] cursor-pointer"
        >
          <Printer className="h-4 w-4" /> Cetak Nota
        </button>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
          <div>
            <BuihLogo subtitle="Laundry & Dry Cleaning" />
            <p className="mt-2 text-xs text-slate-500">
              Jl. Raya Kaliraya No. 12, Kec. Beji, Kota Depok · +62 812-3456-7890
            </p>
          </div>
          <div className="text-right">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Nota Resmi Transaksi
            </div>
            <div className="text-lg font-extrabold text-[#0B2B46]">{order.kode_order}</div>
            <div className="mt-1">
              <StatusBadge status={order.status} />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 text-xs sm:text-sm">
          <div>
            <div className="text-slate-400">Pelanggan</div>
            <div className="font-bold text-[#0B2B46]">{order.pelanggan?.nama}</div>
            <div className="text-slate-600">{order.pelanggan?.no_hp}</div>
          </div>
          <div className="text-right">
            <div className="text-slate-400">Tanggal Masuk</div>
            <div className="font-semibold text-[#0B2B46]">
              {formatTanggalWaktu(order.tgl_masuk)}
            </div>
            {order.tgl_diambil && (
              <div className="text-slate-500 text-xs mt-0.5">
                Diambil: {formatTanggalWaktu(order.tgl_diambil)}
              </div>
            )}
          </div>
        </div>

        <table className="w-full text-sm border-y border-slate-200">
          <thead>
            <tr className="border-b border-slate-200 text-left text-xs uppercase text-slate-500">
              <th className="py-2.5">Layanan</th>
              <th className="py-2.5">Jumlah</th>
              <th className="py-2.5">Harga</th>
              <th className="py-2.5 text-right">Subtotal</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {order.detail_orders.map((d) => (
              <tr key={d.id_detail}>
                <td className="py-2.5 font-semibold text-[#0B2B46]">
                  {d.layanan?.nama_layanan} ({d.layanan?.paket})
                </td>
                <td className="py-2.5 text-slate-600">
                  {d.berat_aktual ?? d.jumlah} {d.layanan?.satuan}
                </td>
                <td className="py-2.5 text-slate-600">{formatRupiah(d.harga_satuan_saat_order)}</td>
                <td className="py-2.5 text-right font-bold text-[#0B2B46]">
                  {formatRupiah(d.subtotal)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
          <div className="sm:col-span-4 flex flex-col items-center rounded-xl bg-[#F4F8FA] p-4">
            <QRCodeSVG value={order.kode_order} size={88} />
            <span className="mt-2 text-xs font-extrabold text-[#0B2B46]">
              Kode: {order.kode_pengambilan}
            </span>
          </div>

          <div className="sm:col-span-8 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Subtotal Layanan</span>
              <span className="font-semibold">{formatRupiah(order.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">
                Denda Keterlambatan ({order.hari_terlambat} hari)
              </span>
              <span className="font-semibold">{formatRupiah(order.denda)}</span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-extrabold text-[#0B2B46]">
              <span>Total Tagihan</span>
              <span>{formatRupiah(order.total_tagihan)}</span>
            </div>
            <div className="flex justify-between text-emerald-700 font-bold">
              <span>Total Pembayaran</span>
              <span>{formatRupiah(order.total_dibayar)}</span>
            </div>
            <div className="flex justify-between font-extrabold text-[#0097A7]">
              <span>Sisa Pembayaran</span>
              <span>{formatRupiah(order.sisa_pembayaran)}</span>
            </div>
            <div className="flex justify-between items-center pt-1">
              <span className="text-slate-500">Status Pembayaran</span>
              <PaymentBadge status={order.status_pembayaran} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
