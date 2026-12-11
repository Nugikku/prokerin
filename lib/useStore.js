import { useEffect, useState } from 'react';
import seed from './data.json';
import { load, save } from './storage';
export const STATUS = ['Belum', 'Terjadwal', 'Proses', 'Selesai', 'Diganti'];
export function useStore() {
  const [d, setD] = useState(seed);
  const [ready, setReady] = useState(false);
  useEffect(() => { load().then((v) => { if (v) setD(v); setReady(true); }); }, []);
  useEffect(() => { if (ready) save(d); }, [d, ready]);
  return [d, setD, () => setD(seed), ready];
}
export const hadirPct = (d) => {
  const rows = d.ab.slice(1), cols = d.ab[0].length, aktif = [];
  for (let j = 1; j < cols; j++) if (rows.some((r) => r[j])) aktif.push(j);
  return { aktif: aktif.length, per: rows.map((r) => (aktif.length ? Math.round((aktif.filter((j) => r[j]).length / aktif.length) * 100) : 0)) };
};
