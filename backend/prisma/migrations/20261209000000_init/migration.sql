-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "TipeLayanan" AS ENUM ('Kiloan', 'Satuan');

-- CreateEnum
CREATE TYPE "PaketLayanan" AS ENUM ('Reguler', 'Express');

-- CreateEnum
CREATE TYPE "StatusOrder" AS ENUM ('Diterima', 'Diproses', 'Selesai', 'Diambil', 'Dibatalkan');

-- CreateTable
CREATE TABLE "pelanggan" (
    "id_pelanggan" SERIAL NOT NULL,
    "nama" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "no_hp" TEXT NOT NULL,
    "alamat" TEXT NOT NULL DEFAULT '',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pelanggan_pkey" PRIMARY KEY ("id_pelanggan")
);

-- CreateTable
CREATE TABLE "karyawan" (
    "id_karyawan" SERIAL NOT NULL,
    "nama" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "no_hp" TEXT NOT NULL,
    "jabatan" TEXT NOT NULL DEFAULT 'Staf Operasional',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "karyawan_pkey" PRIMARY KEY ("id_karyawan")
);

-- CreateTable
CREATE TABLE "layanan" (
    "id_layanan" SERIAL NOT NULL,
    "nama_layanan" TEXT NOT NULL,
    "tipe_layanan" "TipeLayanan" NOT NULL,
    "paket" "PaketLayanan" NOT NULL,
    "harga_satuan" DECIMAL(12,2) NOT NULL,
    "satuan" TEXT NOT NULL,
    "estimasi_hari" INTEGER NOT NULL,
    "estimasi_jam" INTEGER NOT NULL DEFAULT 24,
    "estimasi_teks" TEXT NOT NULL DEFAULT '1 hari',
    "status_aktif" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "layanan_pkey" PRIMARY KEY ("id_layanan")
);

-- CreateTable
CREATE TABLE "orders" (
    "id_order" SERIAL NOT NULL,
    "kode_order" TEXT NOT NULL,
    "kode_pengambilan" TEXT NOT NULL,
    "id_pelanggan" INTEGER NOT NULL,
    "id_karyawan" INTEGER,
    "metode_pengantaran" TEXT NOT NULL DEFAULT 'Antar di Tempat',
    "alamat_jemput" TEXT,
    "tgl_masuk" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "estimasi_selesai" TIMESTAMP(3),
    "tgl_selesai" TIMESTAMP(3),
    "tgl_diambil" TIMESTAMP(3),
    "status" "StatusOrder" NOT NULL DEFAULT 'Diterima',
    "total_harga" DECIMAL(12,2) NOT NULL,
    "catatan" TEXT,

    CONSTRAINT "orders_pkey" PRIMARY KEY ("id_order")
);

-- CreateTable
CREATE TABLE "detail_order" (
    "id_detail" SERIAL NOT NULL,
    "id_order" INTEGER NOT NULL,
    "id_layanan" INTEGER NOT NULL,
    "jumlah" DECIMAL(10,2) NOT NULL,
    "berat_aktual" DECIMAL(10,2),
    "harga_satuan_saat_order" DECIMAL(12,2) NOT NULL,
    "subtotal" DECIMAL(12,2) NOT NULL,

    CONSTRAINT "detail_order_pkey" PRIMARY KEY ("id_detail")
);

-- CreateTable
CREATE TABLE "pembayaran" (
    "id_pembayaran" SERIAL NOT NULL,
    "id_order" INTEGER NOT NULL,
    "metode" TEXT NOT NULL,
    "jumlah_bayar" DECIMAL(12,2) NOT NULL,
    "tgl_bayar" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "catatan" TEXT,

    CONSTRAINT "pembayaran_pkey" PRIMARY KEY ("id_pembayaran")
);

-- CreateTable
CREATE TABLE "log_status" (
    "id_log" SERIAL NOT NULL,
    "id_order" INTEGER NOT NULL,
    "id_karyawan" INTEGER,
    "status_lama" TEXT NOT NULL,
    "status_baru" TEXT NOT NULL,
    "waktu_ubah" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "keterangan" TEXT,

    CONSTRAINT "log_status_pkey" PRIMARY KEY ("id_log")
);

-- CreateTable
CREATE TABLE "pengaturan" (
    "id_pengaturan" INTEGER NOT NULL DEFAULT 1,
    "nama_laundry" TEXT NOT NULL DEFAULT 'BUIH Laundry',
    "tagline" TEXT NOT NULL DEFAULT 'Cuci Praktis, Bersih Maksimal',
    "alamat" TEXT NOT NULL DEFAULT 'Jl. Raya Kaliraya No. 12, Kec. Beji, Depok, Kota Depok',
    "jam_operasional" TEXT NOT NULL DEFAULT 'Senin – Sabtu, 08.00 – 20.00 WIB',
    "no_whatsapp" TEXT NOT NULL DEFAULT '6281234567890',
    "batas_pengambilan_hari" INTEGER NOT NULL DEFAULT 7,
    "denda_per_hari" DECIMAL(12,2) NOT NULL DEFAULT 2000,
    "maks_denda_persen" INTEGER NOT NULL DEFAULT 50,
    "template_wa_selesai" TEXT NOT NULL DEFAULT 'Halo {nama}, cucian Anda dengan kode {kode_order} sudah SELESAI dan siap diambil di BUIH Laundry. Total tagihan: {total}.',
    "template_wa_pengingat" TEXT NOT NULL DEFAULT 'Halo {nama}, pengingat ramah dari BUIH Laundry. Cucian {kode_order} sudah selesai sejak {tgl_selesai}. Mohon segera diambil sebelum melewati batas 7 hari untuk menghindari denda keterlambatan.',

    CONSTRAINT "pengaturan_pkey" PRIMARY KEY ("id_pengaturan")
);

-- CreateIndex
CREATE UNIQUE INDEX "pelanggan_email_key" ON "pelanggan"("email");

-- CreateIndex
CREATE UNIQUE INDEX "karyawan_email_key" ON "karyawan"("email");

-- CreateIndex
CREATE UNIQUE INDEX "layanan_nama_layanan_tipe_layanan_paket_key" ON "layanan"("nama_layanan", "tipe_layanan", "paket");

-- CreateIndex
CREATE UNIQUE INDEX "orders_kode_order_key" ON "orders"("kode_order");

-- AddForeignKey
ALTER TABLE "orders" ADD CONSTRAINT "orders_id_pelanggan_fkey" FOREIGN KEY ("id_pelanggan") REFERENCES "pelanggan"("id_pelanggan") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "orders" ADD CONSTRAINT "orders_id_karyawan_fkey" FOREIGN KEY ("id_karyawan") REFERENCES "karyawan"("id_karyawan") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "detail_order" ADD CONSTRAINT "detail_order_id_order_fkey" FOREIGN KEY ("id_order") REFERENCES "orders"("id_order") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "detail_order" ADD CONSTRAINT "detail_order_id_layanan_fkey" FOREIGN KEY ("id_layanan") REFERENCES "layanan"("id_layanan") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pembayaran" ADD CONSTRAINT "pembayaran_id_order_fkey" FOREIGN KEY ("id_order") REFERENCES "orders"("id_order") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "log_status" ADD CONSTRAINT "log_status_id_order_fkey" FOREIGN KEY ("id_order") REFERENCES "orders"("id_order") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "log_status" ADD CONSTRAINT "log_status_id_karyawan_fkey" FOREIGN KEY ("id_karyawan") REFERENCES "karyawan"("id_karyawan") ON DELETE SET NULL ON UPDATE CASCADE;

