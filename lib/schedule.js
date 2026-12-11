export const fmt = (t) => `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
// bentrok: tanggal, jam, dan penanggung jawab sama
export function bentrok(pk) {
  const m = {}, out = new Set();
  pk.forEach((x) => { if (x.tgl && x.jam && x.pj) (m[`${x.tgl}|${x.jam}|${x.pj}`] ||= []).push(x.id); });
  Object.values(m).forEach((a) => a.length > 1 && a.forEach((i) => out.add(i)));
  return out;
}
export function streak(pg) {
  let i = pg.length - 1, n = 0;
  while (i >= 0 && !pg[i].i.length) i--;
  while (i >= 0 && pg[i].i.length) { n++; i--; }
  return n;
}
export function lencana({ selesai, total, streakN, rata }) {
  return [
    [selesai >= 1, '🌱 Proker pertama'], [selesai >= 10, '🏅 10 proker'],
    [total > 0 && selesai / total >= 0.5, '🎯 Separuh jalan'], [streakN >= 3, `🔥 Streak ${streakN} hari`],
    [rata === 100, '🏆 Hadir penuh'], [total > 0 && selesai === total, '🎉 Semua tuntas'],
  ].filter((b) => b[0]).map((b) => b[1]);
}
