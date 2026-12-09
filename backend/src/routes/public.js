import express from 'express';
import { prisma } from '../lib/prisma.js';

const router = express.Router();

router.get('/queue-summary', async (_req, res, next) => {
  try {
    const [grouped, pengaturan] = await Promise.all([
      prisma.order.groupBy({
        by: ['status'],
        _count: { id_order: true },
      }),
      prisma.pengaturan.findUnique({ where: { id_pengaturan: 1 } }),
    ]);

    const counts = {
      Diterima: 0,
      Diproses: 0,
      Selesai: 0,
      Diambil: 0,
      Dibatalkan: 0,
    };

    for (const row of grouped) {
      counts[row.status] = row._count.id_order;
    }

    return res.json({
      counts,
      updated_at: new Date().toISOString(),
      info: pengaturan
        ? {
            nama_laundry: pengaturan.nama_laundry,
            tagline: pengaturan.tagline,
            alamat: pengaturan.alamat,
            jam_operasional: pengaturan.jam_operasional,
            no_whatsapp: pengaturan.no_whatsapp,
            batas_pengambilan_hari: pengaturan.batas_pengambilan_hari,
            denda_per_hari: Number(pengaturan.denda_per_hari),
            maks_denda_persen: pengaturan.maks_denda_persen,
          }
        : null,
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
