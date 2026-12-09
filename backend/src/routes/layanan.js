import express from 'express';
import { prisma } from '../lib/prisma.js';
import { authenticate, optionalAuth, requireRole } from '../middleware/auth.js';

const router = express.Router();

function formatLayanan(l) {
  return {
    ...l,
    harga_satuan: Number(l.harga_satuan),
  };
}

router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const { tipe_layanan, paket, search, include_inactive } = req.query;

    const where = {};
    if (!(req.user?.role === 'KARYAWAN' && include_inactive === 'true')) {
      where.status_aktif = true;
    }
    if (tipe_layanan && ['Kiloan', 'Satuan'].includes(tipe_layanan)) {
      where.tipe_layanan = tipe_layanan;
    }
    if (paket && ['Reguler', 'Express'].includes(paket)) {
      where.paket = paket;
    }
    if (search) {
      where.nama_layanan = {
        contains: String(search).trim(),
        mode: 'insensitive',
      };
    }

    const layanan = await prisma.layanan.findMany({
      where,
      orderBy: [{ tipe_layanan: 'asc' }, { id_layanan: 'asc' }],
    });

    return res.json({
      data: layanan.map(formatLayanan),
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/', authenticate, requireRole('KARYAWAN'), async (req, res, next) => {
  try {
    const {
      nama_layanan,
      tipe_layanan,
      paket,
      harga_satuan,
      satuan,
      estimasi_hari,
      estimasi_jam,
      estimasi_teks,
      status_aktif,
    } = req.body;

    if (!nama_layanan || !tipe_layanan || !paket || harga_satuan === undefined || !satuan) {
      return res.status(400).json({
        message: 'Nama layanan, tipe layanan, paket, harga satuan, dan satuan wajib diisi.',
      });
    }

    if (!['Kiloan', 'Satuan'].includes(tipe_layanan)) {
      return res.status(400).json({ message: 'Tipe layanan harus Kiloan atau Satuan.' });
    }
    if (!['Reguler', 'Express'].includes(paket)) {
      return res.status(400).json({ message: 'Paket harus Reguler atau Express.' });
    }

    const harga = Number(harga_satuan);
    const estHari = Number(estimasi_hari ?? 1);
    const estJam = Number(estimasi_jam ?? estHari * 24);
    if (Number.isNaN(harga) || harga <= 0) {
      return res.status(400).json({ message: 'Harga satuan harus lebih dari 0.' });
    }
    if (Number.isNaN(estHari) || estHari < 1) {
      return res.status(400).json({ message: 'Estimasi hari minimal 1.' });
    }

    const created = await prisma.layanan.create({
      data: {
        nama_layanan: String(nama_layanan).trim(),
        tipe_layanan,
        paket,
        harga_satuan: harga,
        satuan: String(satuan).trim(),
        estimasi_hari: estHari,
        estimasi_jam: estJam,
        estimasi_teks: estimasi_teks ? String(estimasi_teks).trim() : `${estHari} hari`,
        status_aktif: status_aktif !== undefined ? Boolean(status_aktif) : true,
      },
    });

    return res.status(201).json({
      message: 'Layanan berhasil ditambahkan.',
      data: formatLayanan(created),
    });
  } catch (err) {
    if (err.code === 'P2002') {
      return res.status(409).json({
        message: 'Layanan dengan nama, tipe, dan paket tersebut sudah ada.',
      });
    }
    return next(err);
  }
});

router.put('/:id', authenticate, requireRole('KARYAWAN'), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ message: 'ID layanan tidak valid.' });

    const existing = await prisma.layanan.findUnique({ where: { id_layanan: id } });
    if (!existing) return res.status(404).json({ message: 'Layanan tidak ditemukan.' });

    const {
      nama_layanan,
      tipe_layanan,
      paket,
      harga_satuan,
      satuan,
      estimasi_hari,
      estimasi_jam,
      estimasi_teks,
      status_aktif,
    } = req.body;

    if (tipe_layanan && !['Kiloan', 'Satuan'].includes(tipe_layanan)) {
      return res.status(400).json({ message: 'Tipe layanan harus Kiloan atau Satuan.' });
    }
    if (paket && !['Reguler', 'Express'].includes(paket)) {
      return res.status(400).json({ message: 'Paket harus Reguler atau Express.' });
    }

    const harga = harga_satuan !== undefined ? Number(harga_satuan) : Number(existing.harga_satuan);
    if (Number.isNaN(harga) || harga <= 0) {
      return res.status(400).json({ message: 'Harga satuan harus lebih dari 0.' });
    }

    const estHari = estimasi_hari !== undefined ? Number(estimasi_hari) : existing.estimasi_hari;
    const estJam = estimasi_jam !== undefined ? Number(estimasi_jam) : existing.estimasi_jam;

    const updated = await prisma.layanan.update({
      where: { id_layanan: id },
      data: {
        nama_layanan: nama_layanan !== undefined ? String(nama_layanan).trim() : existing.nama_layanan,
        tipe_layanan: tipe_layanan ?? existing.tipe_layanan,
        paket: paket ?? existing.paket,
        harga_satuan: harga,
        satuan: satuan !== undefined ? String(satuan).trim() : existing.satuan,
        estimasi_hari: estHari,
        estimasi_jam: estJam,
        estimasi_teks: estimasi_teks !== undefined ? String(estimasi_teks).trim() : existing.estimasi_teks,
        status_aktif: status_aktif !== undefined ? Boolean(status_aktif) : existing.status_aktif,
      },
    });

    return res.json({
      message: 'Layanan berhasil diperbarui.',
      data: formatLayanan(updated),
    });
  } catch (err) {
    if (err.code === 'P2002') {
      return res.status(409).json({
        message: 'Kombinasi nama, tipe, dan paket layanan sudah ada.',
      });
    }
    return next(err);
  }
});

router.delete('/:id', authenticate, requireRole('KARYAWAN'), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ message: 'ID layanan tidak valid.' });

    const existing = await prisma.layanan.findUnique({ where: { id_layanan: id } });
    if (!existing) return res.status(404).json({ message: 'Layanan tidak ditemukan.' });

    const usageCount = await prisma.detailOrder.count({ where: { id_layanan: id } });
    if (usageCount > 0) {
      const deactivated = await prisma.layanan.update({
        where: { id_layanan: id },
        data: { status_aktif: false },
      });
      return res.json({
        message: 'Layanan pernah digunakan pada transaksi, status diubah menjadi nonaktif.',
        deactivated: true,
        data: formatLayanan(deactivated),
      });
    }

    await prisma.layanan.delete({ where: { id_layanan: id } });
    return res.json({ message: 'Layanan berhasil dihapus.', deactivated: false });
  } catch (err) {
    return next(err);
  }
});

export default router;
