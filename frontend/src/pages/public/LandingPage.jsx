import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Clock,
  MapPin,
  MessageCircle,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Timer,
  Truck,
  Zap,
} from 'lucide-react';
import { apiFetch } from '../../utils/api';
import { formatRupiah, formatWhatsAppUrl } from '../../utils/format';
import { useAuth } from '../../context/AuthContext';
import { ErrorBanner, LoadingSpinner } from '../../components/StateViews';

const FAQ_ITEMS = [
  {
    q: 'Berapa minimal dan maksimal order layanan kiloan?',
    a: 'Minimal pencucian layanan kiloan adalah 1 kg. Untuk menjaga kualitas pengerjaan, batas maksimal total layanan kiloan dalam satu order adalah 50 kg.',
  },
  {
    q: 'Apa perbedaan paket Reguler dan Express?',
    a: 'Paket Reguler cocok untuk kebutuhan harian dengan tarif lebih hemat (estimasi 1–4 hari tergantung layanan). Paket Express memprioritaskan antrean Anda dengan pengerjaan mulai 6 jam untuk Cuci Mamel & Cuci Kering.',
  },
  {
    q: 'Bagaimana ketentuan batas waktu pengambilan dan denda?',
    a: 'Pelanggan memiliki batas waktu 7 hari setelah cucian berstatus Selesai untuk mengambil cucian tanpa biaya tambahan. Mulai hari ke-8 setelah selesai, dikenakan denda penyimpanan Rp2.000/hari dengan batas maksimal 50% dari subtotal order.',
  },
  {
    q: 'Apakah tersedia layanan antar-jemput?',
    a: 'Ya, saat membuat order Anda dapat memilih metode Antar di Tempat maupun Antar-Jemput ke alamat Anda di area Depok dan sekitarnya.',
  },
];

export function LandingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const target = document.getElementById(location.hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, [location.hash]);

  const [paket, setPaket] = useState('Reguler');
  const [layanan, setLayanan] = useState([]);
  const [loadingLayanan, setLoadingLayanan] = useState(true);
  const [layananError, setLayananError] = useState('');

  const [queueData, setQueueData] = useState({
    counts: { Diterima: 0, Diproses: 0, Selesai: 0, Diambil: 0 },
    info: null,
  });
  const [loadingQueue, setLoadingQueue] = useState(true);
  const [openFaq, setOpenFaq] = useState(0);

  const loadLayanan = async () => {
    try {
      setLoadingLayanan(true);
      setLayananError('');
      const res = await apiFetch('/layanan');
      setLayanan(res.data || []);
    } catch (err) {
      setLayananError(err.message);
    } finally {
      setLoadingLayanan(false);
    }
  };

  const loadQueue = async () => {
    try {
      const res = await apiFetch('/public/queue-summary');
      setQueueData(res);
    } catch {
      // silent retry on interval
    } finally {
      setLoadingQueue(false);
    }
  };

  useEffect(() => {
    loadLayanan();
    loadQueue();
    const timer = setInterval(loadQueue, 10000);
    return () => clearInterval(timer);
  }, []);

  const handleCuciSekarang = () => {
    if (!user) {
      navigate('/login', {
        state: {
          from: '/app/order/baru',
          notice: 'Kamu harus login terlebih dahulu^^',
        },
      });
      return;
    }
    if (user.role === 'KARYAWAN') {
      navigate('/admin/order/baru');
      return;
    }
    navigate('/app/order/baru');
  };

  const kiloanFiltered = layanan.filter(
    (l) => l.tipe_layanan === 'Kiloan' && l.paket === paket
  );
  const satuanPreview = layanan
    .filter((l) => l.tipe_layanan === 'Satuan' && l.paket === paket)
    .slice(0, 5);

  const info = queueData.info || {
    nama_laundry: 'BUIH Laundry',
    alamat: 'Jl. Raya Kaliraya No. 12, Kec. Beji, Depok, Kota Depok',
    jam_operasional: 'Senin – Sabtu, 08.00 – 20.00 WIB',
    no_whatsapp: '6281234567890',
    batas_pengambilan_hari: 7,
    denda_per_hari: 2000,
    maks_denda_persen: 50,
  };

  return (
    <div className="space-y-10 pb-6">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-r from-[#071E32] via-[#0B2B46] to-[#0B556B] text-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold text-cyan-200 backdrop-blur">
                <Sparkles className="h-3.5 w-3.5 text-[#FACC15]" />
                BUIH Laundry & Dry Cleaning
              </div>
              <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl leading-tight">
                Cuci Praktis, <br />
                <span className="text-[#22D3EE]">Bersih Maksimal</span>
              </h1>
              <p className="text-sm sm:text-base text-slate-200 leading-relaxed max-w-xl">
                Layanan laundry terpercaya dengan hasil bersih, rapi, dan tepat waktu. Tersedia
                layanan antar di tempat maupun antar-jemput sesuai kebutuhanmu.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleCuciSekarang}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#FACC15] px-5 py-3 text-sm font-bold text-[#0B2B46] shadow-md hover:bg-yellow-300 transition cursor-pointer"
                >
                  <Sparkles className="h-4 w-4" />
                  Cuci Sekarang | Pesan Antar-Jemput
                </button>
                <Link
                  to="/layanan"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white hover:bg-white/20 transition"
                >
                  Lihat Layanan
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              <div className="space-y-4">
                <div className="flex items-start gap-3 rounded-2xl bg-white/10 p-3.5 backdrop-blur-sm border border-white/10">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FACC15]/20 text-[#FACC15]">
                    <Zap className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold">Proses Cepat</h3>
                    <p className="text-xs text-slate-200">Selesai sesuai estimasi, tersedia Express 6 jam.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-2xl bg-white/10 p-3.5 backdrop-blur-sm border border-white/10">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cyan-400/20 text-cyan-300">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold">Hasil Bersih & Rapi</h3>
                    <p className="text-xs text-slate-200">Wangi, higienis, dan terawat maksimal.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-2xl bg-white/10 p-3.5 backdrop-blur-sm border border-white/10">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-400/20 text-emerald-300">
                    <Truck className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold">Layanan Fleksibel</h3>
                    <p className="text-xs text-slate-200">Bisa antar di tempat atau antar-jemput.</p>
                  </div>
                </div>
              </div>

              <div className="relative overflow-hidden rounded-2xl border-2 border-white/20 shadow-xl">
                <img
                  src="/images/hero-laundry.jpg"
                  alt="BUIH Laundry - Handuk bersih terlipat rapi"
                  className="h-64 w-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#071E32]/85 to-transparent p-3">
                  <span className="text-xs font-semibold text-cyan-200">
                    Tracking status order real-time dari HP
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Tentang Laundry Bar */}
      <section id="tentang-kami" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-sm">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-12 items-center">
            <div className="md:col-span-4 border-l-4 border-[#0097A7] pl-4">
              <h2 className="text-xl font-extrabold text-[#0B2B46]">Tentang BUIH</h2>
              <p className="mt-1 text-xs sm:text-sm text-slate-600 leading-relaxed">
                BUIH adalah layanan laundry modern terpercaya yang memberikan kemudahan mencuci dengan
                proses yang praktis, cepat, dan transparan.
              </p>
            </div>
            <div className="md:col-span-3 flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E6F7F8] text-[#0097A7]">
                <MapPin className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Alamat</h3>
                <p className="text-sm font-semibold text-[#0B2B46]">{info.alamat}</p>
              </div>
            </div>
            <div className="md:col-span-3 flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E6F7F8] text-[#0097A7]">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Jam Operasional
                </h3>
                <p className="text-sm font-semibold text-[#0B2B46]">{info.jam_operasional}</p>
              </div>
            </div>
            <div className="md:col-span-2 flex justify-start md:justify-end">
              <a
                href={formatWhatsAppUrl(
                  info.no_whatsapp,
                  'Halo BUIH Laundry, saya ingin bertanya tentang layanan laundry.'
                )}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 transition"
              >
                <MessageCircle className="h-4 w-4" />
                Hubungi Kami
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Layanan Unggulan */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-l-4 border-[#0097A7] pl-4">
          <div>
            <h2 className="text-2xl font-extrabold text-[#0B2B46]">Layanan Unggulan</h2>
            <p className="text-sm text-slate-500">
              Pilih layanan sesuai kebutuhanmu, dengan harga transparan dan estimasi yang jelas.
            </p>
          </div>
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-xs self-start">
            {['Reguler', 'Express'].map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPaket(p)}
                className={`rounded-lg px-4 py-1.5 text-xs font-bold transition cursor-pointer ${
                  paket === p
                    ? 'bg-[#0B2B46] text-white shadow-xs'
                    : 'text-slate-600 hover:text-[#0B2B46]'
                }`}
              >
                {p === 'Express' ? '⚡ Express' : 'Reguler'}
              </button>
            ))}
          </div>
        </div>

        {layananError && <ErrorBanner message={layananError} onRetry={loadLayanan} />}

        {loadingLayanan ? (
          <LoadingSpinner label="Memuat daftar layanan..." />
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Kiloan Table */}
            <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-base font-extrabold text-[#0B2B46]">
                  Layanan Kiloan ({paket})
                </h3>
                <span className="rounded-full bg-[#E6F7F8] px-2.5 py-0.5 text-xs font-bold text-[#0097A7]">
                  Min 1 kg · Maks 50 kg
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-[#0B2B46] text-white text-left">
                      <th className="rounded-l-lg px-3 py-2 font-semibold">Jenis Layanan</th>
                      <th className="px-3 py-2 font-semibold">Harga / Kg</th>
                      <th className="rounded-r-lg px-3 py-2 font-semibold">Estimasi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {kiloanFiltered.map((item) => (
                      <tr key={item.id_layanan} className="hover:bg-slate-50">
                        <td className="px-3 py-2.5 font-semibold text-[#0B2B46]">
                          {item.nama_layanan}
                        </td>
                        <td className="px-3 py-2.5 font-bold text-[#0097A7]">
                          {formatRupiah(item.harga_satuan)}
                        </td>
                        <td className="px-3 py-2.5 text-slate-600">{item.estimasi_teks}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Satuan Preview */}
            <div className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-base font-extrabold text-[#0B2B46]">
                  Layanan Satuan ({paket})
                </h3>
                <span className="text-xs font-semibold text-slate-400">Per Item</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-[#0B2B46] text-white text-left">
                      <th className="rounded-l-lg px-3 py-2 font-semibold">Jenis Barang</th>
                      <th className="px-3 py-2 font-semibold">Harga</th>
                      <th className="rounded-r-lg px-3 py-2 font-semibold">Estimasi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {satuanPreview.map((item) => (
                      <tr key={item.id_layanan} className="hover:bg-slate-50">
                        <td className="px-3 py-2.5 font-semibold text-[#0B2B46]">
                          {item.nama_layanan}
                        </td>
                        <td className="px-3 py-2.5 font-bold text-[#0097A7]">
                          {formatRupiah(item.harga_satuan)}
                        </td>
                        <td className="px-3 py-2.5 text-slate-600">{item.estimasi_teks}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Persuasive Express Card */}
            <div className="lg:col-span-3 flex flex-col justify-between rounded-2xl border border-cyan-200 bg-gradient-to-br from-[#E6F7F8] via-white to-cyan-50 p-5 shadow-sm">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-[#0B2B46] px-3 py-1 text-xs font-bold text-[#FACC15]">
                  <Timer className="h-3.5 w-3.5" />
                  Paket Prioritas
                </div>
                <h3 className="text-2xl font-extrabold text-[#0B2B46] leading-tight">
                  Pilih Paket <span className="text-[#0097A7]">Express, Anti Ngaret!</span>
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Butuh pakaian bersih dalam hitungan jam? Paket Express kami selesai mulai 6 jam
                  dengan kualitas cuci dan setrika tetap terjaga.
                </p>
              </div>
              <Link
                to="/layanan"
                className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl bg-[#FACC15] px-4 py-3 text-sm font-extrabold text-[#0B2B46] shadow-sm hover:bg-yellow-300 transition"
              >
                Lihat Semua Layanan
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        )}

        {/* Perbandingan Paket Reguler vs Express */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-[#0B2B46] font-extrabold">
              REG
            </div>
            <div>
              <h4 className="font-extrabold text-[#0B2B46]">Paket Reguler — Hemat & Terjadwal</h4>
              <p className="mt-1 text-sm text-slate-600">
                Mulai Rp4.000/kg dengan estimasi 1–3 hari untuk kiloan dan 2–4 hari untuk satuan.
                Cocok untuk cucian rutin mingguan.
              </p>
            </div>
          </div>
          <div className="rounded-2xl border border-cyan-200 bg-[#E6F7F8]/60 p-5 flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0097A7] text-white font-extrabold">
              EXP
            </div>
            <div>
              <h4 className="font-extrabold text-[#0B2B46]">Paket Express — Prioritas Anti Ngaret</h4>
              <p className="mt-1 text-sm text-slate-600">
                Mulai Rp6.000/kg dengan pengerjaan cepat mulai 6 jam (Cuci Mamel / Kering) hingga
                1–2 hari untuk layanan bedcover dan jas.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Cara Kerja Laundry */}
      <section id="cara-kerja" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-5">
        <div className="border-l-4 border-[#0097A7] pl-4">
          <h2 className="text-2xl font-extrabold text-[#0B2B46]">Cara Kerja Laundry</h2>
          <p className="text-sm text-slate-500">
            Ikuti cara mudah menggunakan layanan BUIH Laundry untuk dua prosedur pengantaran.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {/* Antar di Tempat */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <span className="inline-flex items-center gap-2 rounded-lg bg-[#0B2B46] px-3 py-1.5 text-xs font-bold text-white">
              Antar di Tempat
            </span>
            <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { step: '1', text: 'Pilih layanan & buat order' },
                { step: '2', text: 'Antar & timbang di outlet' },
                { step: '3', text: 'Proses pencucian & pantau status' },
                { step: '4', text: 'Ambil cucian dengan nota' },
              ].map((s) => (
                <div key={s.step} className="rounded-xl bg-[#F4F8FA] p-3 border border-slate-100">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#0097A7] text-xs font-bold text-white">
                    {s.step}
                  </span>
                  <p className="mt-2 text-xs font-semibold text-[#0B2B46] leading-snug">{s.text}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Antar-Jemput */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <span className="inline-flex items-center gap-2 rounded-lg bg-[#0097A7] px-3 py-1.5 text-xs font-bold text-white">
              Antar-Jemput
            </span>
            <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { step: '1', text: 'Buat pesanan antar-jemput' },
                { step: '2', text: 'Kurir jemput & timbang cucian' },
                { step: '3', text: 'Proses pencucian & update status' },
                { step: '4', text: 'Cucian diantar kembali rapi' },
              ].map((s) => (
                <div key={s.step} className="rounded-xl bg-[#E6F7F8]/50 p-3 border border-cyan-100">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#0B2B46] text-xs font-bold text-white">
                    {s.step}
                  </span>
                  <p className="mt-2 text-xs font-semibold text-[#0B2B46] leading-snug">{s.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. Ketentuan Layanan & Status Antrean Hari Ini */}
      <section id="ketentuan" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Ketentuan Layanan */}
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-extrabold text-[#0B2B46]">Ketentuan Layanan</h2>
            <ul className="mt-4 space-y-3 text-sm text-slate-600">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#0097A7]" />
                <span>
                  Minimal pencucian layanan kiloan adalah <strong>1 kg</strong> dan maksimal{' '}
                  <strong>50 kg</strong> per order.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#0097A7]" />
                <span>
                  Layanan satuan berlaku untuk barang tertentu (jas, jaket, kebaya, bed cover,
                  sprei, gorden, selimut, handuk).
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#0097A7]" />
                <span>
                  Batas waktu pengambilan cucian adalah <strong>{info.batas_pengambilan_hari} hari</strong>{' '}
                  setelah status Selesai. Mulai hari ke-8 dikenakan denda{' '}
                  <strong>{formatRupiah(info.denda_per_hari)}/hari</strong> (maks{' '}
                  {info.maks_denda_persen}% subtotal).
                </span>
              </li>
            </ul>
          </div>

          {/* Status Antrean Hari Ini */}
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-extrabold text-[#0B2B46]">Status Antrean Hari Ini</h2>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <RefreshCw className="h-3.5 w-3.5 text-[#0097A7]" />
                Diperbarui otomatis setiap 10 detik
              </span>
            </div>

            {loadingQueue ? (
              <LoadingSpinner label="Memuat status antrean..." />
            ) : (
              <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-xl border border-slate-200 border-t-4 border-t-[#0B2B46] bg-[#E6F7F8]/50 p-4 text-center">
                  <div className="text-xs font-bold text-slate-600">Diterima</div>
                  <div className="mt-2 text-3xl font-extrabold text-[#0B2B46]">
                    {queueData.counts.Diterima ?? 0}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 border-t-4 border-t-[#0097A7] bg-[#E6F7F8]/50 p-4 text-center">
                  <div className="text-xs font-bold text-slate-600">Diproses</div>
                  <div className="mt-2 text-3xl font-extrabold text-[#0097A7]">
                    {queueData.counts.Diproses ?? 0}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 border-t-4 border-t-[#FACC15] bg-amber-50/70 p-4 text-center">
                  <div className="text-xs font-bold text-slate-600">Selesai</div>
                  <div className="mt-2 text-3xl font-extrabold text-[#0B2B46]">
                    {queueData.counts.Selesai ?? 0}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 border-t-4 border-t-emerald-500 bg-emerald-50/60 p-4 text-center">
                  <div className="text-xs font-bold text-slate-600">Diambil</div>
                  <div className="mt-2 text-3xl font-extrabold text-emerald-700">
                    {queueData.counts.Diambil ?? 0}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 6. FAQ & Lokasi Outlet */}
      <section id="faq" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-extrabold text-[#0B2B46]">Pertanyaan Umum (FAQ)</h2>
            <div className="mt-4 divide-y divide-slate-100">
              {FAQ_ITEMS.map((item, idx) => (
                <div key={item.q} className="py-3">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                    className="flex w-full items-center justify-between text-left text-sm font-bold text-[#0B2B46] cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 text-slate-400 transition-transform ${
                        openFaq === idx ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {openFaq === idx && (
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">{item.a}</p>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col justify-between">
            <div>
              <h2 className="text-lg font-extrabold text-[#0B2B46]">Lokasi Outlet BUIH</h2>
              <p className="mt-1 text-sm text-slate-500">{info.alamat}</p>
              <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-[#E6F7F8]">
                <iframe
                  title="Peta Lokasi BUIH Laundry"
                  src="https://www.openstreetmap.org/export/embed.html?bbox=106.815%2C-6.382%2C106.845%2C-6.358&layer=mapnik"
                  className="h-52 w-full border-0"
                  loading="lazy"
                />
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
              <span>{info.jam_operasional}</span>
              <a
                href={formatWhatsAppUrl(info.no_whatsapp, 'Halo BUIH Laundry, mohon share lokasi outlet.')}
                target="_blank"
                rel="noreferrer"
                className="font-bold text-[#0097A7] hover:underline"
              >
                Tanya Arah via WhatsApp →
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
