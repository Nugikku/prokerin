import { useState } from 'react';
import { bentrok, fmt } from '../lib/schedule';
const HARI = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
const BLN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

export default function Kalender({ d, setD }) {
  const first = d.pk.find((x) => x.tgl)?.tgl;
  const base = first ? new Date(first + 'T00:00') : new Date();
  const [ym, setYm] = useState([base.getFullYear(), base.getMonth()]);
  const [mulai, setMulai] = useState(fmt(new Date()));
  const [per, setPer] = useState(3);
  const [y, m] = ym, bt = bentrok(d.pk);
  const lead = (new Date(y, m, 1).getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate();
  const cells = [...Array(lead).fill(null), ...Array.from({ length: n }, (_, i) => i + 1)];
  const pindah = (k) => { const t = new Date(y, m + k, 1); setYm([t.getFullYear(), t.getMonth()]); };
  const set = (id, p) => setD({ ...d, pk: d.pk.map((x) => (x.id === id ? { ...x, ...p } : x)) });
  const belum = d.pk.filter((x) => !x.tgl && x.s !== 'Selesai' && x.s !== 'Diganti');
  const otomatis = () => {
    const t = new Date(mulai + 'T00:00'), map = {};
    belum.forEach((x, k) => { if (k && k % per === 0) t.setDate(t.getDate() + 1); map[x.id] = fmt(t); });
    setD({ ...d, pk: d.pk.map((x) => (map[x.id] ? { ...x, tgl: map[x.id], s: x.s === 'Belum' ? 'Terjadwal' : x.s } : x)) });
  };
  return (
    <>
      <div className="row between wrapr">
        <div className="row"><button className="btn" onClick={() => pindah(-1)}>‹</button><b>{BLN[m]} {y}</b><button className="btn" onClick={() => pindah(1)}>›</button></div>
        {bt.size > 0 && <span className="warn">⚠ {bt.size} proker bentrok (tanggal, jam, dan PJ sama)</span>}
      </div>
      <div className="cal">
        {HARI.map((h) => <div key={h} className="ch">{h}</div>)}
        {cells.map((day, i) => (
          <div key={i} className={'cd ' + (day ? '' : 'kosong')}>
            {day && <small className="mu">{day}</small>}
            {day && d.pk.filter((x) => x.tgl === fmt(new Date(y, m, day))).sort((a, b) => (a.jam || '').localeCompare(b.jam || '')).map((x) => (
              <div key={x.id} className={'ev s-' + x.s + (bt.has(x.id) ? ' bt' : '')} title={x.n}>{x.jam} {x.n}</div>
            ))}
          </div>
        ))}
      </div>
      <div className="card" style={{ marginTop: 14 }}>
        <div className="row between wrapr"><b>Belum dijadwalkan ({belum.length})</b>
          <div className="row wrapr">
            <input type="date" value={mulai} onChange={(e) => setMulai(e.target.value)} />
            <input type="number" min="1" max="10" value={per} onChange={(e) => setPer(+e.target.value || 1)} style={{ width: 60 }} title="Proker per hari" />
            <button className="btn pri" disabled={!belum.length} onClick={otomatis}>⚡ Jadwalkan otomatis</button>
          </div></div>
        {belum.map((x) => (
          <div key={x.id} className="row between unj"><span>{x.n}</span>
            <input type="date" value="" onChange={(e) => set(x.id, { tgl: e.target.value, s: x.s === 'Belum' ? 'Terjadwal' : x.s })} /></div>
        ))}
      </div>
    </>
  );
}
