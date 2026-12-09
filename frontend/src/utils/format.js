export function formatRupiah(amount) {
  const num = Number(amount || 0);
  return 'Rp' + Math.round(num).toLocaleString('id-ID');
}

export function formatTanggal(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleDateString('id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatTanggalWaktu(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  const datePart = d.toLocaleDateString('id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  const timePart = d.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });
  return `${datePart} pukul ${timePart} WIB`;
}

export function formatWhatsAppUrl(phone, text = '') {
  let clean = String(phone || '').replace(/\D/g, '');
  if (clean.startsWith('0')) {
    clean = '62' + clean.slice(1);
  }
  const encoded = text ? `?text=${encodeURIComponent(text)}` : '';
  return `https://wa.me/${clean}${encoded}`;
}

export const STATUS_STYLES = {
  Diterima: {
    bg: 'bg-sky-100 text-sky-800 border-sky-200',
    dot: 'bg-sky-500',
    cardBorder: 'border-t-4 border-t-[#0B2B46]',
  },
  Diproses: {
    bg: 'bg-amber-100 text-amber-800 border-amber-200',
    dot: 'bg-amber-500',
    cardBorder: 'border-t-4 border-t-[#0097A7]',
  },
  Selesai: {
    bg: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    dot: 'bg-emerald-500',
    cardBorder: 'border-t-4 border-t-[#FACC15]',
  },
  Diambil: {
    bg: 'bg-slate-100 text-slate-700 border-slate-200',
    dot: 'bg-slate-500',
    cardBorder: 'border-t-4 border-t-slate-400',
  },
  Dibatalkan: {
    bg: 'bg-rose-100 text-rose-700 border-rose-200',
    dot: 'bg-rose-500',
    cardBorder: 'border-t-4 border-t-rose-400',
  },
};

export const PAYMENT_STYLES = {
  Lunas: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  Sebagian: 'bg-amber-100 text-amber-800 border-amber-200',
  'Belum Bayar': 'bg-rose-100 text-rose-700 border-rose-200',
  Dibatalkan: 'bg-slate-100 text-slate-600 border-slate-200',
  Dikembalikan: 'bg-purple-100 text-purple-800 border-purple-200',
};
