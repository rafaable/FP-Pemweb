import assert from 'node:assert/strict';
import { calculateDenda, enrichOrder } from '../src/utils/orderCalculations.js';

const now = Date.now();
const daysAgo = (d) => new Date(now - d * 86400 * 1000).toISOString();

// 1. Day 7 after finish -> 0 denda
const d7 = calculateDenda({
  status: 'Selesai',
  total_harga: 50000,
  tgl_selesai: daysAgo(7),
});
assert.equal(d7.hari_terlambat, 0);
assert.equal(d7.denda, 0);

// 2. Day 8 after finish -> 1 day late -> Rp2.000
const d8 = calculateDenda({
  status: 'Selesai',
  total_harga: 50000,
  tgl_selesai: daysAgo(8),
});
assert.equal(d8.hari_terlambat, 1);
assert.equal(d8.denda, 2000);

// 3. Day 100 after finish -> capped at 50% of subtotal (25.000 for 50.000 subtotal)
const d100 = calculateDenda({
  status: 'Selesai',
  total_harga: 50000,
  tgl_selesai: daysAgo(100),
});
assert.equal(d100.denda, 25000);

// 4. Enrich order with partial payments
const enriched = enrichOrder({
  status: 'Selesai',
  total_harga: 50000,
  tgl_selesai: daysAgo(9), // 2 days late -> 4.000 fine -> total 54.000
  pembayarans: [
    { id_pembayaran: 1, metode: 'QRIS', jumlah_bayar: 20000 },
    { id_pembayaran: 2, metode: 'Tunai', jumlah_bayar: 10000 },
  ],
  detail_orders: [],
});
assert.equal(enriched.denda, 4000);
assert.equal(enriched.total_tagihan, 54000);
assert.equal(enriched.total_dibayar, 30000);
assert.equal(enriched.sisa_pembayaran, 24000);
assert.equal(enriched.status_pembayaran, 'Sebagian');

console.log('ALL BUSINESS RULE UNIT TESTS PASSED!');
