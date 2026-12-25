// Perhitungan waktu shalat dan tanggal Hijriah. Semua berjalan di browser; lokasi tidak dikirim ke mana pun.
import { Coordinates, CalculationMethod, PrayerTimes, Rounding } from './vendor/adhan.esm.min.js';

export const WAKTU = [['subuh', 'Subuh'], ['zuhur', 'Zuhur'], ['asar', 'Asar'], ['magrib', 'Magrib'], ['isya', 'Isya']];
export const BAWAAN = { hijri: 0, menit: { subuh: 3, zuhur: 3, asar: 3, magrib: 3, isya: 3 } };
export const KUNINGAN = { lat: -6.9759, lon: 108.4838, nama: 'Kab. Kuningan', tz: 'Asia/Jakarta' };
const jepit = (v, a, b) => Math.min(b, Math.max(a, Number.isFinite(+v) ? Math.round(+v) : 0));
export const rapikan = p => ({ hijri: jepit(p && p.hijri, -2, 2), menit: Object.fromEntries(WAKTU.map(([k]) => [k, jepit(p && p.menit && p.menit[k] !== undefined ? p.menit[k] : BAWAAN.menit[k], -15, 15)])) });

// Sudut Subuh 20 derajat dan Isya 18 derajat (acuan Kemenag RI) ditambah koreksi menit per waktu.
export function hitung(lat, lon, y, m, d, menit) {
  const p = CalculationMethod.Other(); p.fajrAngle = 20; p.ishaAngle = 18; p.rounding = Rounding.Nearest;
  p.adjustments = { fajr: menit.subuh, dhuhr: menit.zuhur, asr: menit.asar, maghrib: menit.magrib, isha: menit.isya };
  const t = new PrayerTimes(new Coordinates(lat, lon), new Date(y, m - 1, d), p);
  return { subuh: t.fajr, terbit: t.sunrise, zuhur: t.dhuhr, asar: t.asr, magrib: t.maghrib, isya: t.isha };
}
export const jam = (date, tz) => new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: tz }).format(date);
export function tanggalDi(tz, now = new Date()) {
  const [y, m, d] = new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit', timeZone: tz }).format(now).split('-').map(Number);
  return { y, m, d };
}

/* ---------- Hijriah ---------- */
export const BULAN_H = ['Muharram', 'Safar', 'Rabiul Awal', 'Rabiul Akhir', 'Jumadil Awal', 'Jumadil Akhir', 'Rajab', 'Syaban', 'Ramadan', 'Syawal', 'Dzulkaidah', 'Dzulhijjah'];
export const BULAN_M = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
export const HARI = ['Ahad', 'Senin', 'Selasa', 'Rabu', 'Kamis', "Jum'at", 'Sabtu'];
const F = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'UTC' });
export function hijri(y, m, d, koreksi = 0) {
  const p = Object.fromEntries(F.formatToParts(new Date(Date.UTC(y, m - 1, d + koreksi, 12))).filter(x => x.type !== 'literal').map(x => [x.type, x.value]));
  return { d: +p.day, m: +p.month, y: parseInt(p.year) };
}
export const teksHijri = h => `${h.d} ${BULAN_H[h.m - 1]} ${h.y} H`;
const PENTING = { '1-1': 'Tahun Baru Hijriah', '1-10': 'Hari Asyura', '3-12': 'Maulid Nabi', '7-27': "Isra Mi'raj", '8-15': 'Nisfu Syaban', '9-1': 'Awal Ramadan', '9-17': 'Nuzulul Quran', '10-1': 'Idul Fitri', '12-9': 'Hari Arafah', '12-10': 'Idul Adha' };
export const penting = h => PENTING[`${h.m}-${h.d}`] || (h.d >= 13 && h.d <= 15 ? 'Ayyamul Bidh' : '');
export function hariDalamBulan(y, m) { return new Date(y, m, 0).getDate(); }
