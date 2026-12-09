import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const LAYANAN_DATA = [
  // Kiloan - Reguler & Express
  { nama_layanan: 'Cuci Mamel', tipe_layanan: 'Kiloan', paket: 'Reguler', harga_satuan: 4000, satuan: 'kg', estimasi_hari: 1, estimasi_jam: 24, estimasi_teks: '1 hari' },
  { nama_layanan: 'Cuci Mamel', tipe_layanan: 'Kiloan', paket: 'Express', harga_satuan: 6000, satuan: 'kg', estimasi_hari: 1, estimasi_jam: 6, estimasi_teks: '6 jam' },
  { nama_layanan: 'Cuci Kering', tipe_layanan: 'Kiloan', paket: 'Reguler', harga_satuan: 5000, satuan: 'kg', estimasi_hari: 1, estimasi_jam: 24, estimasi_teks: '1 hari' },
  { nama_layanan: 'Cuci Kering', tipe_layanan: 'Kiloan', paket: 'Express', harga_satuan: 8000, satuan: 'kg', estimasi_hari: 1, estimasi_jam: 6, estimasi_teks: '6 jam' },
  { nama_layanan: 'Cuci Lipat', tipe_layanan: 'Kiloan', paket: 'Reguler', harga_satuan: 6000, satuan: 'kg', estimasi_hari: 1, estimasi_jam: 24, estimasi_teks: '1 hari' },
  { nama_layanan: 'Cuci Lipat', tipe_layanan: 'Kiloan', paket: 'Express', harga_satuan: 9000, satuan: 'kg', estimasi_hari: 1, estimasi_jam: 8, estimasi_teks: '8 jam' },
  { nama_layanan: 'Cuci Setrika', tipe_layanan: 'Kiloan', paket: 'Reguler', harga_satuan: 8000, satuan: 'kg', estimasi_hari: 3, estimasi_jam: 72, estimasi_teks: '3 hari' },
  { nama_layanan: 'Cuci Setrika', tipe_layanan: 'Kiloan', paket: 'Express', harga_satuan: 12000, satuan: 'kg', estimasi_hari: 1, estimasi_jam: 24, estimasi_teks: '1 hari' },

  // Satuan - Reguler & Express
  { nama_layanan: 'Jas / Blazer', tipe_layanan: 'Satuan', paket: 'Reguler', harga_satuan: 25000, satuan: 'pcs', estimasi_hari: 3, estimasi_jam: 72, estimasi_teks: '3 hari' },
  { nama_layanan: 'Jas / Blazer', tipe_layanan: 'Satuan', paket: 'Express', harga_satuan: 40000, satuan: 'pcs', estimasi_hari: 1, estimasi_jam: 24, estimasi_teks: '1 hari' },
  { nama_layanan: 'Jaket Tebal / Parka', tipe_layanan: 'Satuan', paket: 'Reguler', harga_satuan: 20000, satuan: 'pcs', estimasi_hari: 3, estimasi_jam: 72, estimasi_teks: '3 hari' },
  { nama_layanan: 'Jaket Tebal / Parka', tipe_layanan: 'Satuan', paket: 'Express', harga_satuan: 32000, satuan: 'pcs', estimasi_hari: 1, estimasi_jam: 24, estimasi_teks: '1 hari' },
  { nama_layanan: 'Gaun / Kebaya', tipe_layanan: 'Satuan', paket: 'Reguler', harga_satuan: 30000, satuan: 'pcs', estimasi_hari: 4, estimasi_jam: 96, estimasi_teks: '4 hari' },
  { nama_layanan: 'Gaun / Kebaya', tipe_layanan: 'Satuan', paket: 'Express', harga_satuan: 48000, satuan: 'pcs', estimasi_hari: 2, estimasi_jam: 48, estimasi_teks: '2 hari' },
  { nama_layanan: 'Selimut Tipis', tipe_layanan: 'Satuan', paket: 'Reguler', harga_satuan: 15000, satuan: 'pcs', estimasi_hari: 3, estimasi_jam: 72, estimasi_teks: '3 hari' },
  { nama_layanan: 'Selimut Tipis', tipe_layanan: 'Satuan', paket: 'Express', harga_satuan: 25000, satuan: 'pcs', estimasi_hari: 1, estimasi_jam: 24, estimasi_teks: '1 hari' },
  { nama_layanan: 'Selimut Tebal', tipe_layanan: 'Satuan', paket: 'Reguler', harga_satuan: 25000, satuan: 'pcs', estimasi_hari: 4, estimasi_jam: 96, estimasi_teks: '4 hari' },
  { nama_layanan: 'Selimut Tebal', tipe_layanan: 'Satuan', paket: 'Express', harga_satuan: 40000, satuan: 'pcs', estimasi_hari: 2, estimasi_jam: 48, estimasi_teks: '2 hari' },
  { nama_layanan: 'Bed Cover Single', tipe_layanan: 'Satuan', paket: 'Reguler', harga_satuan: 25000, satuan: 'pcs', estimasi_hari: 4, estimasi_jam: 96, estimasi_teks: '4 hari' },
  { nama_layanan: 'Bed Cover Single', tipe_layanan: 'Satuan', paket: 'Express', harga_satuan: 40000, satuan: 'pcs', estimasi_hari: 2, estimasi_jam: 48, estimasi_teks: '2 hari' },
  { nama_layanan: 'Bed Cover Double/King', tipe_layanan: 'Satuan', paket: 'Reguler', harga_satuan: 35000, satuan: 'pcs', estimasi_hari: 4, estimasi_jam: 96, estimasi_teks: '4 hari' },
  { nama_layanan: 'Bed Cover Double/King', tipe_layanan: 'Satuan', paket: 'Express', harga_satuan: 55000, satuan: 'pcs', estimasi_hari: 2, estimasi_jam: 48, estimasi_teks: '2 hari' },
  { nama_layanan: 'Sprei Single', tipe_layanan: 'Satuan', paket: 'Reguler', harga_satuan: 12000, satuan: 'pcs', estimasi_hari: 2, estimasi_jam: 48, estimasi_teks: '2 hari' },
  { nama_layanan: 'Sprei Single', tipe_layanan: 'Satuan', paket: 'Express', harga_satuan: 20000, satuan: 'pcs', estimasi_hari: 1, estimasi_jam: 12, estimasi_teks: '12 jam' },
  { nama_layanan: 'Sprei Double/King', tipe_layanan: 'Satuan', paket: 'Reguler', harga_satuan: 18000, satuan: 'pcs', estimasi_hari: 2, estimasi_jam: 48, estimasi_teks: '2 hari' },
  { nama_layanan: 'Sprei Double/King', tipe_layanan: 'Satuan', paket: 'Express', harga_satuan: 28000, satuan: 'pcs', estimasi_hari: 1, estimasi_jam: 12, estimasi_teks: '12 jam' },
  { nama_layanan: 'Gorden (per lembar)', tipe_layanan: 'Satuan', paket: 'Reguler', harga_satuan: 15000, satuan: 'lembar', estimasi_hari: 3, estimasi_jam: 72, estimasi_teks: '3 hari' },
  { nama_layanan: 'Gorden (per lembar)', tipe_layanan: 'Satuan', paket: 'Express', harga_satuan: 25000, satuan: 'lembar', estimasi_hari: 1, estimasi_jam: 24, estimasi_teks: '1 hari' },
  { nama_layanan: 'Handuk Mandi Besar', tipe_layanan: 'Satuan', paket: 'Reguler', harga_satuan: 8000, satuan: 'pcs', estimasi_hari: 2, estimasi_jam: 48, estimasi_teks: '2 hari' },
  { nama_layanan: 'Handuk Mandi Besar', tipe_layanan: 'Satuan', paket: 'Express', harga_satuan: 14000, satuan: 'pcs', estimasi_hari: 1, estimasi_jam: 12, estimasi_teks: '12 jam' },
];

async function main() {
  console.log('Seeding BUIH Laundry database...');

  // 1. Pengaturan
  await prisma.pengaturan.upsert({
    where: { id_pengaturan: 1 },
    update: {},
    create: {
      id_pengaturan: 1,
      nama_laundry: 'BUIH Laundry',
      tagline: 'Cuci Praktis, Bersih Maksimal',
      alamat: 'Jl. Raya Kaliraya No. 12, Kec. Beji, Depok, Kota Depok',
      jam_operasional: 'Senin – Sabtu, 08.00 – 20.00 WIB',
      no_whatsapp: '6281234567890',
      batas_pengambilan_hari: 7,
      denda_per_hari: 2000,
      maks_denda_persen: 50,
    },
  });

  // 2. Karyawan
  const karyawanPassword = await bcrypt.hash('karyawan123', 10);
  const rizki = await prisma.karyawan.upsert({
    where: { email: 'rizki@buihlaundry.id' },
    update: {},
    create: {
      nama: 'Rizki Pratama',
      email: 'rizki@buihlaundry.id',
      password_hash: karyawanPassword,
      no_hp: '081234567801',
      jabatan: 'Kepala Operasional',
    },
  });

  const dewi = await prisma.karyawan.upsert({
    where: { email: 'dewi@buihlaundry.id' },
    update: {},
    create: {
      nama: 'Dewi Anggraini',
      email: 'dewi@buihlaundry.id',
      password_hash: karyawanPassword,
      no_hp: '081234567802',
      jabatan: 'Kasir & Frontdesk',
    },
  });

  // 3. Pelanggan
  const pelangganPassword = await bcrypt.hash('pelanggan123', 10);
  const nabila = await prisma.pelanggan.upsert({
    where: { email: 'nabila@mail.com' },
    update: {},
    create: {
      nama: 'Nabila Putri',
      email: 'nabila@mail.com',
      password_hash: pelangganPassword,
      no_hp: '081234567890',
      alamat: 'Jl. Margonda Raya No. 88, Beji, Depok',
    },
  });

  const fajar = await prisma.pelanggan.upsert({
    where: { email: 'fajar@mail.com' },
    update: {},
    create: {
      nama: 'Fajar Ramadhan',
      email: 'fajar@mail.com',
      password_hash: pelangganPassword,
      no_hp: '081398765432',
      alamat: 'Jl. Kukusan Teknik No. 5, Beji, Depok',
    },
  });

  const siti = await prisma.pelanggan.upsert({
    where: { email: 'siti@mail.com' },
    update: {},
    create: {
      nama: 'Siti Nurfadilah',
      email: 'siti@mail.com',
      password_hash: pelangganPassword,
      no_hp: '085612349876',
      alamat: 'Jl. Nusantara Raya No. 24, Pancoran Mas, Depok',
    },
  });

  const dimas = await prisma.pelanggan.upsert({
    where: { email: 'dimas@mail.com' },
    update: {},
    create: {
      nama: 'Dimas Subagyo',
      email: 'dimas@mail.com',
      password_hash: pelangganPassword,
      no_hp: '087811223344',
      alamat: 'Jl. Akses UI No. 17, Kelapa Dua, Depok',
    },
  });

  // 4. Layanan
  const layananMap = {};
  for (const item of LAYANAN_DATA) {
    const rec = await prisma.layanan.upsert({
      where: {
        nama_layanan_tipe_layanan_paket: {
          nama_layanan: item.nama_layanan,
          tipe_layanan: item.tipe_layanan,
          paket: item.paket,
        },
      },
      update: {
        harga_satuan: item.harga_satuan,
        satuan: item.satuan,
        estimasi_hari: item.estimasi_hari,
        estimasi_jam: item.estimasi_jam,
        estimasi_teks: item.estimasi_teks,
      },
      create: item,
    });
    layananMap[`${item.nama_layanan}|${item.paket}`] = rec;
  }

  // Only seed sample orders if database has 0 orders (idempotent seed)
  const existingOrders = await prisma.order.count();
  if (existingOrders === 0) {
    const now = new Date();
    const hoursAgo = (h) => new Date(now.getTime() - h * 3600 * 1000);
    const daysAgo = (d) => new Date(now.getTime() - d * 86400 * 1000);
    const hoursFrom = (date, h) => new Date(date.getTime() + h * 3600 * 1000);

    // Order 1: Nabila - Diterima (baru masuk hari ini)
    const lKeringReg = layananMap['Cuci Kering|Reguler'];
    const o1In = hoursAgo(2);
    await prisma.order.create({
      data: {
        kode_order: 'BUIH-20261209-001',
        kode_pengambilan: 'BUIH001',
        id_pelanggan: nabila.id_pelanggan,
        metode_pengantaran: 'Antar-Jemput',
        alamat_jemput: nabila.alamat,
        tgl_masuk: o1In,
        estimasi_selesai: hoursFrom(o1In, 24),
        status: 'Diterima',
        total_harga: 25000,
        catatan: 'Tolong pisahkan baju putih dan berwarna',
        detail_orders: {
          create: [
            {
              id_layanan: lKeringReg.id_layanan,
              jumlah: 5,
              harga_satuan_saat_order: lKeringReg.harga_satuan,
              subtotal: 25000,
            },
          ],
        },
        log_statuses: {
          create: [
            {
              status_lama: '-',
              status_baru: 'Diterima',
              waktu_ubah: o1In,
              keterangan: 'Order dibuat oleh pelanggan',
            },
          ],
        },
      },
    });

    // Order 2: Nabila - Diproses (mix kiloan + satuan)
    const lSetrikaReg = layananMap['Cuci Setrika|Reguler'];
    const lJasReg = layananMap['Jas / Blazer|Reguler'];
    const o2In = hoursAgo(18);
    await prisma.order.create({
      data: {
        kode_order: 'BUIH-20261208-002',
        kode_pengambilan: 'BUIH002',
        id_pelanggan: nabila.id_pelanggan,
        id_karyawan: rizki.id_karyawan,
        metode_pengantaran: 'Antar di Tempat',
        tgl_masuk: o2In,
        estimasi_selesai: hoursFrom(o2In, 72),
        status: 'Diproses',
        total_harga: 57000,
        catatan: 'Jas untuk acara wisuda',
        detail_orders: {
          create: [
            {
              id_layanan: lSetrikaReg.id_layanan,
              jumlah: 4,
              berat_aktual: 4,
              harga_satuan_saat_order: lSetrikaReg.harga_satuan,
              subtotal: 32000,
            },
            {
              id_layanan: lJasReg.id_layanan,
              jumlah: 1,
              harga_satuan_saat_order: lJasReg.harga_satuan,
              subtotal: 25000,
            },
          ],
        },
        pembayarans: {
          create: [
            {
              metode: 'QRIS',
              jumlah_bayar: 30000,
              tgl_bayar: o2In,
              catatan: 'DP awal',
            },
          ],
        },
        log_statuses: {
          create: [
            {
              status_lama: '-',
              status_baru: 'Diterima',
              waktu_ubah: o2In,
              keterangan: 'Order dibuat oleh pelanggan',
            },
            {
              id_karyawan: rizki.id_karyawan,
              status_lama: 'Diterima',
              status_baru: 'Diproses',
              waktu_ubah: hoursAgo(15),
              keterangan: 'Penimbangan aktual selesai dan mulai dicuci',
            },
          ],
        },
      },
    });

    // Order 3: Nabila - Selesai (siap diambil, lunas, dalam masa 7 hari)
    const lLipatReg = layananMap['Cuci Lipat|Reguler'];
    const lBedSingleReg = layananMap['Bed Cover Single|Reguler'];
    const o3In = daysAgo(2);
    const o3Done = hoursAgo(5);
    await prisma.order.create({
      data: {
        kode_order: 'BUIH-20261207-003',
        kode_pengambilan: 'BUIH003',
        id_pelanggan: nabila.id_pelanggan,
        id_karyawan: dewi.id_karyawan,
        metode_pengantaran: 'Antar di Tempat',
        tgl_masuk: o3In,
        estimasi_selesai: hoursFrom(o3In, 96),
        tgl_selesai: o3Done,
        status: 'Selesai',
        total_harga: 49000,
        detail_orders: {
          create: [
            {
              id_layanan: lLipatReg.id_layanan,
              jumlah: 4,
              berat_aktual: 4,
              harga_satuan_saat_order: lLipatReg.harga_satuan,
              subtotal: 24000,
            },
            {
              id_layanan: lBedSingleReg.id_layanan,
              jumlah: 1,
              harga_satuan_saat_order: lBedSingleReg.harga_satuan,
              subtotal: 25000,
            },
          ],
        },
        pembayarans: {
          create: [
            {
              metode: 'Transfer',
              jumlah_bayar: 49000,
              tgl_bayar: o3In,
              catatan: 'Lunas via Transfer BCA',
            },
          ],
        },
        log_statuses: {
          create: [
            {
              status_lama: '-',
              status_baru: 'Diterima',
              waktu_ubah: o3In,
              keterangan: 'Order masuk di outlet',
            },
            {
              id_karyawan: rizki.id_karyawan,
              status_lama: 'Diterima',
              status_baru: 'Diproses',
              waktu_ubah: daysAgo(1),
              keterangan: 'Proses pencucian & pengeringan',
            },
            {
              id_karyawan: dewi.id_karyawan,
              status_lama: 'Diproses',
              status_baru: 'Selesai',
              waktu_ubah: o3Done,
              keterangan: 'Cucian selesai dan siap diambil',
            },
          ],
        },
      },
    });

    // Order 4: Fajar - Diterima (today)
    const lMamelReg = layananMap['Cuci Mamel|Reguler'];
    const o4In = hoursAgo(1);
    await prisma.order.create({
      data: {
        kode_order: 'BUIH-20261209-004',
        kode_pengambilan: 'BUIH004',
        id_pelanggan: fajar.id_pelanggan,
        metode_pengantaran: 'Antar di Tempat',
        tgl_masuk: o4In,
        estimasi_selesai: hoursFrom(o4In, 24),
        status: 'Diterima',
        total_harga: 20000,
        detail_orders: {
          create: [
            {
              id_layanan: lMamelReg.id_layanan,
              jumlah: 5,
              harga_satuan_saat_order: lMamelReg.harga_satuan,
              subtotal: 20000,
            },
          ],
        },
        log_statuses: {
          create: [
            {
              status_lama: '-',
              status_baru: 'Diterima',
              waktu_ubah: o4In,
              keterangan: 'Order dibuat oleh pelanggan',
            },
          ],
        },
      },
    });

    // Order 5: Siti - Diproses (Express)
    const lSetrikaExp = layananMap['Cuci Setrika|Express'];
    const o5In = hoursAgo(6);
    await prisma.order.create({
      data: {
        kode_order: 'BUIH-20261209-005',
        kode_pengambilan: 'BUIH005',
        id_pelanggan: siti.id_pelanggan,
        id_karyawan: rizki.id_karyawan,
        metode_pengantaran: 'Antar-Jemput',
        alamat_jemput: siti.alamat,
        tgl_masuk: o5In,
        estimasi_selesai: hoursFrom(o5In, 24),
        status: 'Diproses',
        total_harga: 36000,
        detail_orders: {
          create: [
            {
              id_layanan: lSetrikaExp.id_layanan,
              jumlah: 3,
              berat_aktual: 3,
              harga_satuan_saat_order: lSetrikaExp.harga_satuan,
              subtotal: 36000,
            },
          ],
        },
        log_statuses: {
          create: [
            {
              status_lama: '-',
              status_baru: 'Diterima',
              waktu_ubah: o5In,
              keterangan: 'Order jemput kurir',
            },
            {
              id_karyawan: rizki.id_karyawan,
              status_lama: 'Diterima',
              status_baru: 'Diproses',
              waktu_ubah: hoursAgo(4),
              keterangan: 'Prioritas Express',
            },
          ],
        },
      },
    });

    // Order 6: Dimas - Selesai LEWAT 7 HARI (10 hari lalu -> denda 3 hari x 2000 = 6000)
    const lBedDoubleExp = layananMap['Bed Cover Double/King|Express'];
    const o6In = daysAgo(12);
    const o6Done = daysAgo(10);
    await prisma.order.create({
      data: {
        kode_order: 'BUIH-20261127-006',
        kode_pengambilan: 'BUIH006',
        id_pelanggan: dimas.id_pelanggan,
        id_karyawan: rizki.id_karyawan,
        metode_pengantaran: 'Antar di Tempat',
        tgl_masuk: o6In,
        estimasi_selesai: hoursFrom(o6In, 48),
        tgl_selesai: o6Done,
        status: 'Selesai',
        total_harga: 55000,
        catatan: 'Belum diambil pelanggan, melewati batas 7 hari',
        detail_orders: {
          create: [
            {
              id_layanan: lBedDoubleExp.id_layanan,
              jumlah: 1,
              harga_satuan_saat_order: lBedDoubleExp.harga_satuan,
              subtotal: 55000,
            },
          ],
        },
        log_statuses: {
          create: [
            {
              status_lama: '-',
              status_baru: 'Diterima',
              waktu_ubah: o6In,
              keterangan: 'Order masuk',
            },
            {
              id_karyawan: rizki.id_karyawan,
              status_lama: 'Diterima',
              status_baru: 'Diproses',
              waktu_ubah: daysAgo(11),
              keterangan: 'Mulai dikerjakan',
            },
            {
              id_karyawan: rizki.id_karyawan,
              status_lama: 'Diproses',
              status_baru: 'Selesai',
              waktu_ubah: o6Done,
              keterangan: 'Selesai tepat waktu',
            },
          ],
        },
      },
    });

    // Order 7: Nabila - Diambil (riwayat selesai & lunas)
    const lJaketExp = layananMap['Jaket Tebal / Parka|Express'];
    const o7In = daysAgo(5);
    const o7Done = daysAgo(4);
    const o7Pickup = daysAgo(3);
    await prisma.order.create({
      data: {
        kode_order: 'BUIH-20261204-007',
        kode_pengambilan: 'BUIH007',
        id_pelanggan: nabila.id_pelanggan,
        id_karyawan: dewi.id_karyawan,
        metode_pengantaran: 'Antar di Tempat',
        tgl_masuk: o7In,
        estimasi_selesai: hoursFrom(o7In, 24),
        tgl_selesai: o7Done,
        tgl_diambil: o7Pickup,
        status: 'Diambil',
        total_harga: 32000,
        detail_orders: {
          create: [
            {
              id_layanan: lJaketExp.id_layanan,
              jumlah: 1,
              harga_satuan_saat_order: lJaketExp.harga_satuan,
              subtotal: 32000,
            },
          ],
        },
        pembayarans: {
          create: [
            {
              metode: 'Tunai',
              jumlah_bayar: 32000,
              tgl_bayar: o7Pickup,
              catatan: 'Bayar saat pengambilan',
            },
          ],
        },
        log_statuses: {
          create: [
            {
              status_lama: '-',
              status_baru: 'Diterima',
              waktu_ubah: o7In,
              keterangan: 'Order dibuat oleh pelanggan',
            },
            {
              id_karyawan: rizki.id_karyawan,
              status_lama: 'Diterima',
              status_baru: 'Diproses',
              waktu_ubah: daysAgo(4),
              keterangan: 'Mulai pencucian',
            },
            {
              id_karyawan: rizki.id_karyawan,
              status_lama: 'Diproses',
              status_baru: 'Selesai',
              waktu_ubah: o7Done,
              keterangan: 'Siap diambil',
            },
            {
              id_karyawan: dewi.id_karyawan,
              status_lama: 'Selesai',
              status_baru: 'Diambil',
              waktu_ubah: o7Pickup,
              keterangan: 'Diambil pelanggan',
            },
          ],
        },
      },
    });

    // Order 8: Fajar - Dibatalkan
    const o8In = daysAgo(4);
    await prisma.order.create({
      data: {
        kode_order: 'BUIH-20261205-008',
        kode_pengambilan: 'BUIH008',
        id_pelanggan: fajar.id_pelanggan,
        id_karyawan: dewi.id_karyawan,
        metode_pengantaran: 'Antar di Tempat',
        tgl_masuk: o8In,
        estimasi_selesai: hoursFrom(o8In, 24),
        status: 'Dibatalkan',
        total_harga: 16000,
        catatan: 'Pelanggan membatalkan sebelum proses dimulai',
        detail_orders: {
          create: [
            {
              id_layanan: lKeringReg.id_layanan,
              jumlah: 3.2,
              harga_satuan_saat_order: lKeringReg.harga_satuan,
              subtotal: 16000,
            },
          ],
        },
        log_statuses: {
          create: [
            {
              status_lama: '-',
              status_baru: 'Diterima',
              waktu_ubah: o8In,
              keterangan: 'Order masuk',
            },
            {
              id_karyawan: dewi.id_karyawan,
              status_lama: 'Diterima',
              status_baru: 'Dibatalkan',
              waktu_ubah: daysAgo(4),
              keterangan: 'Dibatalkan atas permintaan pelanggan',
            },
          ],
        },
      },
    });
  }

  console.log('Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
