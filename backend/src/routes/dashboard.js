import express from 'express';
import { prisma } from '../lib/prisma.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { enrichOrder, toNumber } from '../utils/orderCalculations.js';

const router = express.Router();

router.use(authenticate);

// Customer dashboard summary
router.get('/customer', requireRole('PELANGGAN'), async (req, res, next) => {
  try {
    const [orders, pengaturan] = await Promise.all([
      prisma.order.findMany({
        where: { id_pelanggan: req.user.id },
        orderBy: { tgl_masuk: 'desc' },
        include: {
          detail_orders: { include: { layanan: true } },
          pembayarans: true,
        },
      }),
      prisma.pengaturan.findUnique({ where: { id_pengaturan: 1 } }),
    ]);

    const enriched = orders.map((o) => enrichOrder(o, pengaturan || undefined));

    const statusCounts = {
      Diterima: 0,
      Diproses: 0,
      Selesai: 0,
      Diambil: 0,
      Dibatalkan: 0,
    };

    for (const o of enriched) {
      statusCounts[o.status] = (statusCounts[o.status] || 0) + 1;
    }

    const activeOrders = enriched.filter((o) => ['Diterima', 'Diproses', 'Selesai'].includes(o.status));
    const readyForPickup = enriched.filter((o) => o.status === 'Selesai');

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
    const monthOrders = enriched.filter(
      (o) => new Date(o.tgl_masuk) >= startOfMonth && o.status !== 'Dibatalkan'
    );
    const totalDibayarBulanIni = monthOrders.reduce((sum, o) => sum + o.total_dibayar, 0);
    const totalTagihanBulanIni = monthOrders.reduce((sum, o) => sum + o.total_tagihan, 0);
    const totalSisa = enriched
      .filter((o) => o.status !== 'Dibatalkan')
      .reduce((sum, o) => sum + o.sisa_pembayaran, 0);

    return res.json({
      status_counts: statusCounts,
      ready_for_pickup: readyForPickup,
      active_orders: activeOrders.slice(0, 5),
      recent_orders: enriched.slice(0, 3),
      payment_summary: {
        total_pesanan_bulan_ini: monthOrders.length,
        total_tagihan_bulan_ini: totalTagihanBulanIni,
        total_dibayar_bulan_ini: totalDibayarBulanIni,
        total_sisa_tagihan: totalSisa,
      },
    });
  } catch (err) {
    return next(err);
  }
});

// Employee admin dashboard summary
router.get('/summary', requireRole('KARYAWAN'), async (_req, res, next) => {
  try {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
    const sevenDaysAgo = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6, 0, 0, 0, 0);

    const [allOrders, allPayments, pengaturan] = await Promise.all([
      prisma.order.findMany({
        orderBy: { tgl_masuk: 'desc' },
        include: {
          pelanggan: { select: { id_pelanggan: true, nama: true, no_hp: true } },
          detail_orders: { include: { layanan: true } },
          pembayarans: true,
        },
      }),
      prisma.pembayaran.findMany({
        orderBy: { tgl_bayar: 'desc' },
      }),
      prisma.pengaturan.findUnique({ where: { id_pengaturan: 1 } }),
    ]);

    const enriched = allOrders.map((o) => enrichOrder(o, pengaturan || undefined));

    const statusCounts = {
      Diterima: 0,
      Diproses: 0,
      Selesai: 0,
      Diambil: 0,
      Dibatalkan: 0,
    };

    for (const o of enriched) {
      statusCounts[o.status] = (statusCounts[o.status] || 0) + 1;
    }

    const orderMasukHariIni = enriched.filter((o) => new Date(o.tgl_masuk) >= startOfToday).length;
    const belumDiambilList = enriched.filter((o) => o.status === 'Selesai');
    const overdueCount = belumDiambilList.filter((o) => o.hari_terlambat > 0).length;

    const pendapatanHariIni = allPayments
      .filter((p) => new Date(p.tgl_bayar) >= startOfToday)
      .reduce((sum, p) => sum + toNumber(p.jumlah_bayar), 0);

    const pendapatanBulanIni = allPayments
      .filter((p) => new Date(p.tgl_bayar) >= startOfMonth)
      .reduce((sum, p) => sum + toNumber(p.jumlah_bayar), 0);

    const totalTunggakan = enriched
      .filter((o) => o.status !== 'Dibatalkan')
      .reduce((sum, o) => sum + o.sisa_pembayaran, 0);

    // 7-day chart buckets
    const chartBuckets = [];
    for (let i = 6; i >= 0; i--) {
      const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i, 0, 0, 0, 0);
      const nextDay = new Date(day.getTime() + 86400 * 1000);
      const count = enriched.filter((o) => {
        const t = new Date(o.tgl_masuk);
        return t >= day && t < nextDay;
      }).length;
      chartBuckets.push({
        date: day.toISOString().slice(0, 10),
        label: day.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }),
        count,
      });
    }

    return res.json({
      total_orders: enriched.length,
      status_counts: statusCounts,
      order_masuk_hari_ini: orderMasukHariIni,
      belum_diambil_count: belumDiambilList.length,
      overdue_count: overdueCount,
      pendapatan_hari_ini: pendapatanHariIni,
      pendapatan_bulan_ini: pendapatanBulanIni,
      total_tunggakan: totalTunggakan,
      chart_7_hari: chartBuckets,
      recent_orders: enriched.slice(0, 5),
      updated_at: new Date().toISOString(),
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
