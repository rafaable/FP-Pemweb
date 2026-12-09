import express from 'express';
import { prisma } from '../lib/prisma.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { enrichOrder, toNumber } from '../utils/orderCalculations.js';

const router = express.Router();

router.use(authenticate, requireRole('KARYAWAN'));

router.get('/', async (req, res, next) => {
  try {
    const { mode = 'daily', date, month } = req.query;
    const now = new Date();

    let start;
    let end;

    if (mode === 'monthly') {
      const target = month ? String(month) : `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
      const [yStr, mStr] = target.split('-');
      const y = Number(yStr) || now.getFullYear();
      const m = (Number(mStr) || now.getMonth() + 1) - 1;
      start = new Date(y, m, 1, 0, 0, 0, 0);
      end = new Date(y, m + 1, 1, 0, 0, 0, 0);
    } else {
      const target = date ? String(date) : now.toISOString().slice(0, 10);
      const [yStr, mStr, dStr] = target.split('-');
      const y = Number(yStr) || now.getFullYear();
      const m = (Number(mStr) || now.getMonth() + 1) - 1;
      const d = Number(dStr) || now.getDate();
      start = new Date(y, m, d, 0, 0, 0, 0);
      end = new Date(y, m, d + 1, 0, 0, 0, 0);
    }

    const [ordersInPeriod, paymentsInPeriod, allActiveUnpaid, pengaturan] = await Promise.all([
      prisma.order.findMany({
        where: {
          tgl_masuk: { gte: start, lt: end },
        },
        include: {
          pelanggan: { select: { id_pelanggan: true, nama: true, no_hp: true } },
          detail_orders: { include: { layanan: true } },
          pembayarans: true,
        },
        orderBy: { tgl_masuk: 'desc' },
      }),
      prisma.pembayaran.findMany({
        where: {
          tgl_bayar: { gte: start, lt: end },
        },
        include: {
          order: {
            select: {
              id_order: true,
              kode_order: true,
              pelanggan: { select: { nama: true } },
            },
          },
        },
        orderBy: { tgl_bayar: 'desc' },
      }),
      prisma.order.findMany({
        where: {
          status: { not: 'Dibatalkan' },
        },
        include: {
          pelanggan: { select: { id_pelanggan: true, nama: true, no_hp: true } },
          detail_orders: { include: { layanan: true } },
          pembayarans: true,
        },
        orderBy: { tgl_masuk: 'desc' },
      }),
      prisma.pengaturan.findUnique({ where: { id_pengaturan: 1 } }),
    ]);

    const metodeTotals = {
      Tunai: 0,
      QRIS: 0,
      Transfer: 0,
    };

    let totalUangMasuk = 0;
    const formattedPayments = paymentsInPeriod.map((p) => {
      const amount = toNumber(p.jumlah_bayar);
      totalUangMasuk += amount;
      metodeTotals[p.metode] = (metodeTotals[p.metode] || 0) + amount;
      return {
        id_pembayaran: p.id_pembayaran,
        id_order: p.id_order,
        kode_order: p.order.kode_order,
        nama_pelanggan: p.order.pelanggan.nama,
        metode: p.metode,
        jumlah_bayar: amount,
        tgl_bayar: p.tgl_bayar,
        catatan: p.catatan,
      };
    });

    let totalKiloanKg = 0;
    let totalSatuanPcs = 0;
    let totalNilaiOrder = 0;

    for (const o of ordersInPeriod) {
      if (o.status === 'Dibatalkan') continue;
      totalNilaiOrder += toNumber(o.total_harga);
      for (const d of o.detail_orders) {
        if (d.layanan.tipe_layanan === 'Kiloan') {
          totalKiloanKg += toNumber(d.berat_aktual ?? d.jumlah);
        } else {
          totalSatuanPcs += toNumber(d.jumlah);
        }
      }
    }

    const tunggakanList = allActiveUnpaid
      .map((o) => enrichOrder(o, pengaturan || undefined))
      .filter((o) => o.sisa_pembayaran > 0);

    const totalTunggakan = tunggakanList.reduce((sum, o) => sum + o.sisa_pembayaran, 0);

    return res.json({
      mode,
      period_start: start.toISOString(),
      period_end: end.toISOString(),
      ringkasan: {
        jumlah_order: ordersInPeriod.length,
        total_nilai_order: totalNilaiOrder,
        total_uang_masuk: totalUangMasuk,
        total_kiloan_kg: Number(totalKiloanKg.toFixed(2)),
        total_satuan_pcs: totalSatuanPcs,
        total_tunggakan: totalTunggakan,
        metode_totals: metodeTotals,
      },
      pembayaran_list: formattedPayments,
      tunggakan_list: tunggakanList,
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
