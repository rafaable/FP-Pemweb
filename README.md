# BUIH Laundry — Sistem Informasi Manajemen Laundry

Proyek Akhir Pemrograman Web (ET234305 · Semester 3 · Departemen Teknologi Informasi ITS).

Aplikasi web terintegrasi berbasis **React + Vite + Tailwind CSS** (Frontend) dan **Node.js + Express + Prisma + PostgreSQL** (Backend) untuk mengelola seluruh alur operasional bisnis laundry dari pemesanan hingga pengambilan dan rekap laporan.

---

## 1. Analisis Masalah & Proses Bisnis

### Pengguna Aplikasi
1. **Pelanggan (`PELANGGAN`)**: Membuat order layanan kiloan maupun satuan (paket Reguler atau Express), memantau status cucian secara real-time, melihat rincian biaya/denda, dan mencetak nota pengambilan.
2. **Karyawan (`KARYAWAN`)**: Mengelola seluruh operasional melalui area `/admin` — menerima order walk-in, menimbang berat aktual cucian kiloan, memperbarui status order sesuai alur yang sah, mencatat pembayaran bertahap (Tunai/QRIS/Transfer), mengelola tarif layanan, memantau pelanggan, serta memonitor dashboard dan rekap harian/bulanan.

### Alur Status Order (5 Status + Percabangan Keputusan)
- **`Diterima`** → Karyawan memulai pengerjaan (**`Diproses`**) atau membatalkan order (**`Dibatalkan`**).
- **`Diproses`** → Karyawan menandai selesai (**`Selesai`**). *Order berstatus `Diproses` tidak dapat kembali ke `Diterima` atau langsung ke `Diambil`.*
- **`Selesai`** → Karyawan mencatat pengambilan cucian (**`Diambil`**).
- **`Diambil`** & **`Dibatalkan`** → Status akhir (hanya dapat dilihat).

### Aturan Bisnis Utama
- **Batas Layanan Kiloan**: Minimal **1 kg** dan maksimal **50 kg** total berat layanan kiloan dalam satu order (divalidasi di frontend dan backend).
- **Paket Layanan**: Tersedia **Reguler** dan **Express** untuk layanan **Kiloan** maupun **Satuan**.
- **Batas Pengambilan & Denda**: Batas pengambilan tanpa denda adalah **7 hari** setelah tanggal selesai (`tgl_selesai`). Mulai hari ke-8 dikenakan denda **Rp2.000/hari** dengan batas maksimal **50% dari subtotal order**.
- **Transaksi Database & Audit Log**: Pembuatan order dan setiap perubahan status dijalankan dalam `prisma.$transaction` untuk menjamin konsistensi antara `Order`, `DetailOrder`, `Pembayaran`, dan `LogStatus`.

---

## 2. Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    PELANGGAN ||--o{ ORDERS : "membuat"
    KARYAWAN ||--o{ ORDERS : "menangani"
    ORDERS ||--|{ DETAIL_ORDER : "memiliki"
    LAYANAN ||--o{ DETAIL_ORDER : "digunakan_pada"
    ORDERS ||--o{ PEMBAYARAN : "memiliki"
    ORDERS ||--|{ LOG_STATUS : "memiliki_riwayat"
    KARYAWAN ||--o{ LOG_STATUS : "mencatat"

    PELANGGAN {
        int id_pelanggan PK
        string nama
        string email UK
        string password_hash
        string no_hp
        string alamat
    }

    KARYAWAN {
        int id_karyawan PK
        string nama
        string email UK
        string password_hash
        string no_hp
        string jabatan
    }

    LAYANAN {
        int id_layanan PK
        string nama_layanan
        enum tipe_layanan
        enum paket
        decimal harga_satuan
        string satuan
        int estimasi_hari
        int estimasi_jam
        string estimasi_teks
        boolean status_aktif
    }

    ORDERS {
        int id_order PK
        string kode_order UK
        string kode_pengambilan
        int id_pelanggan FK
        int id_karyawan FK
        string metode_pengantaran
        datetime tgl_masuk
        datetime estimasi_selesai
        datetime tgl_selesai
        datetime tgl_diambil
        enum status
        decimal total_harga
        string catatan
    }

    DETAIL_ORDER {
        int id_detail PK
        int id_order FK
        int id_layanan FK
        decimal jumlah
        decimal berat_aktual
        decimal harga_satuan_saat_order
        decimal subtotal
    }

    PEMBAYARAN {
        int id_pembayaran PK
        int id_order FK
        string metode
        decimal jumlah_bayar
        datetime tgl_bayar
        string catatan
    }

    LOG_STATUS {
        int id_log PK
        int id_order FK
        int id_karyawan FK
        string status_lama
        string status_baru
        datetime waktu_ubah
        string keterangan
    }
```

---

## 3. Struktur Direktori

```
FP-Pemweb/
├── backend/
│   ├── prisma/
│   │   ├── migrations/20261209000000_init/migration.sql
│   │   ├── schema.prisma
│   │   └── seed.js
│   ├── src/
│   │   ├── lib/prisma.js
│   │   ├── middleware/auth.js
│   │   ├── routes/
│   │   │   ├── auth.js
│   │   │   ├── dashboard.js
│   │   │   ├── layanan.js
│   │   │   ├── orders.js
│   │   │   ├── pelanggan.js
│   │   │   ├── pengaturan.js
│   │   │   ├── public.js
│   │   │   └── rekap.js
│   │   ├── utils/orderCalculations.js
│   │   ├── app.js
│   │   └── server.js
│   └── tests/
│       ├── api.test.js
│       └── rules.test.js
├── frontend/
│   ├── public/images/hero-laundry.jpg
│   └── src/
│       ├── components/
│       ├── context/AuthContext.jsx
│       ├── layouts/
│       ├── pages/
│       │   ├── public/
│       │   ├── customer/
│       │   └── admin/
│       └── utils/
└── package.json
```

---

## 4. Cara Menjalankan Aplikasi

### Prasyarat
- Node.js v20+ & npm
- PostgreSQL (lokal atau Neon)

### Langkah Setup
1. **Install dependencies**:
   ```bash
   npm --prefix backend install
   npm --prefix frontend install
   ```
2. **Konfigurasi Environment Backend**:
   Salin `backend/.env.example` menjadi `backend/.env` dan sesuaikan `DATABASE_URL` PostgreSQL Anda:
   ```bash
   cp backend/.env.example backend/.env
   ```
3. **Migrasi & Seed Database**:
   ```bash
   npm --prefix backend run db:generate
   npm --prefix backend run db:migrate
   npm --prefix backend run db:seed
   ```
4. **Jalankan Backend & Frontend**:
   ```bash
   # Terminal 1 - Backend (http://localhost:5000)
   npm run dev:backend

   # Terminal 2 - Frontend (http://localhost:5173)
   npm run dev:frontend
   ```

### Akun Demo Hasil Seed
- **Pelanggan**: `nabila@mail.com` / `pelanggan123`
- **Karyawan**: `rizki@buihlaundry.id` / `karyawan123`

### Menjalankan Pengujian
```bash
# Unit test aturan bisnis (denda & perhitungan order)
node backend/tests/rules.test.js

# Integration test API & transaksi database (memerlukan DATABASE_URL aktif)
npm --prefix backend test
```

---

## 5. Kontribusi Anggota Kelompok
- Anggota 1: ...
- Anggota 2: ...
- Anggota 3: ...
- Anggota 4: ...

## 6. Tangkapan Layar Aplikasi
*(Tambahkan tangkapan layar halaman Landing Page, Portal Pelanggan, Detail & Nota Order, serta Dashboard Admin di sini setelah menjalankan demo lokal.)*
