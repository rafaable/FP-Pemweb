import express from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../lib/prisma.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { enrichOrder } from '../utils/orderCalculations.js';

const router = express.Router();

router.use(authenticate, requireRole('KARYAWAN'));

router.get('/', async (req, res, next) => {
  try {
    const { search = '', page = '1', limit = '20' } = req.query;
    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(100, Math.max(1, Number(limit) || 20));
    const skip = (pageNum - 1) * limitNum;

    const where = search
      ? {
          OR: [
            { nama: { contains: String(search).trim(), mode: 'insensitive' } },
            { email: { contains: String(search).trim(), mode: 'insensitive' } },
            { no_hp: { contains: String(search).trim(), mode: 'insensitive' } },
          ],
        }
      : {};

    const [total, list] = await Promise.all([
      prisma.pelanggan.count({ where }),
      prisma.pelanggan.findMany({
        where,
        orderBy: { created_at: 'desc' },
        skip,
        take: limitNum,
        select: {
          id_pelanggan: true,
          nama: true,
          email: true,
          no_hp: true,
          alamat: true,
          created_at: true,
          orders: {
            select: {
              id_order: true,
              status: true,
              total_harga: true,
              tgl_masuk: true,
            },
          },
        },
      }),
    ]);

    const data = list.map((p) => {
      const validOrders = p.orders.filter((o) => o.status !== 'Dibatalkan');
      const totalBelanja = validOrders.reduce((acc, o) => acc + Number(o.total_harga), 0);
      return {
        id_pelanggan: p.id_pelanggan,
        nama: p.nama,
        email: p.email,
        no_hp: p.no_hp,
        alamat: p.alamat,
        created_at: p.created_at,
        jumlah_order: p.orders.length,
        total_belanja: totalBelanja,
      };
    });

    return res.json({
      data,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.max(1, Math.ceil(total / limitNum)),
      },
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ message: 'ID pelanggan tidak valid.' });

    const [pelanggan, pengaturan] = await Promise.all([
      prisma.pelanggan.findUnique({
        where: { id_pelanggan: id },
        select: {
          id_pelanggan: true,
          nama: true,
          email: true,
          no_hp: true,
          alamat: true,
          created_at: true,
          orders: {
            orderBy: { tgl_masuk: 'desc' },
            include: {
              detail_orders: { include: { layanan: true } },
              pembayarans: true,
            },
          },
        },
      }),
      prisma.pengaturan.findUnique({ where: { id_pengaturan: 1 } }),
    ]);

    if (!pelanggan) return res.status(404).json({ message: 'Pelanggan tidak ditemukan.' });

    const enrichedOrders = pelanggan.orders.map((o) => enrichOrder(o, pengaturan || undefined));
    const totalBelanja = enrichedOrders
      .filter((o) => o.status !== 'Dibatalkan')
      .reduce((sum, o) => sum + o.total_tagihan, 0);

    return res.json({
      data: {
        ...pelanggan,
        orders: enrichedOrders,
        jumlah_order: enrichedOrders.length,
        total_belanja: totalBelanja,
      },
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { nama, email, no_hp, alamat, password } = req.body;
    if (!nama || !no_hp) {
      return res.status(400).json({ message: 'Nama dan nomor WhatsApp wajib diisi.' });
    }

    const generatedEmail = email
      ? String(email).trim().toLowerCase()
      : `walkin.${Date.now()}@buih.local`;

    const existing = await prisma.pelanggan.findUnique({ where: { email: generatedEmail } });
    if (existing) {
      return res.status(409).json({ message: 'Email pelanggan sudah terdaftar.' });
    }

    const password_hash = await bcrypt.hash(String(password || 'pelanggan123'), 10);
    const created = await prisma.pelanggan.create({
      data: {
        nama: String(nama).trim(),
        email: generatedEmail,
        no_hp: String(no_hp).trim(),
        alamat: alamat ? String(alamat).trim() : '',
        password_hash,
      },
      select: {
        id_pelanggan: true,
        nama: true,
        email: true,
        no_hp: true,
        alamat: true,
        created_at: true,
      },
    });

    return res.status(201).json({
      message: 'Data pelanggan berhasil ditambahkan.',
      data: created,
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
