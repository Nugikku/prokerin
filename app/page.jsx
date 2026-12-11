'use client';
import { useEffect, useRef, useState } from 'react';
import { useStore, hadirPct } from '../lib/useStore';
import { streak, lencana } from '../lib/schedule';
import { importExcel } from '../lib/excel';
import Proker from '../components/Proker';
import Dashboard from '../components/Dashboard';
import Kalender from '../components/Kalender';
import Progres from '../components/Progres';
import Absensi from '../components/Absensi';
import Confetti from '../components/Confetti';

const TABS = [['dashboard', 'Dashboard'], ['proker', 'Proker'], ['kalender', 'Kalender'], ['progres', 'Progres Harian'], ['absensi', 'Absensi']];
const unduh = (isi, nama, tipe) => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([isi], { type: tipe })); a.download = nama; a.click();
};

export default function Page() {
  const [d, setD, reset] = useStore();
  const [tab, setTab] = useState('dashboard');
  const [theme, setTheme] = useState('light');
  const [konfirm, setKonfirm] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('theme');
    const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
    const initial = saved === 'dark' || saved === 'light' ? saved : (prefersDark ? 'dark' : 'light');
    setTheme(initial);
    document.documentElement.setAttribute('data-theme', initial);
  }, []);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    localStorage.setItem('theme', next);
    document.documentElement.setAttribute('data-theme', next);
  };
  const [boom, setBoom] = useState(false);
  const [pesan, setPesan] = useState('');
  const file = useRef();
  const total = d.pk.length, selesai = d.pk.filter((x) => x.s === 'Selesai').length;
  const proses = d.pk.filter((x) => x.s === 'Proses' || x.s === 'Terjadwal').length;
  const pct = total ? Math.round((selesai / total) * 100) : 0;
  const { per, aktif } = hadirPct(d);
  const rata = per.length ? Math.round(per.reduce((a, b) => a + b, 0) / per.length) : 0;
  const sk = streak(d.pg), badges = lencana({ selesai, total, streakN: sk, rata });
  const fire = () => { setBoom(true); setTimeout(() => setBoom(false), 2400); };

  const csv = () => {
    const q = (s) => `"${String(s ?? '').replace(/"/g, '""')}"`;
    const rows = [['No', 'Proker', 'Status', 'Tanggal', 'Jam', 'PJ', 'Catatan'], ...d.pk.map((x, i) => [i + 1, x.n, x.s, x.tgl, x.jam, x.pj, x.c])];
    unduh('\ufeff' + rows.map((r) => r.map(q).join(',')).join('\n'), 'proker-kkn-tepus.csv', 'text/csv');
  };
  const impor = async (e) => {
    const f = e.target.files[0]; e.target.value = '';
    if (!f) return;
    try {
      const data = /\.json$/i.test(f.name) ? JSON.parse(await f.text()) : await importExcel(f);
      if (!Array.isArray(data.pk) && !data.pg && !data.ab) throw 0;
      setD({ ...d, ...data }); setPesan('Impor berhasil');
    } catch { setPesan('Gagal impor: format file tidak dikenali'); }
    setTimeout(() => setPesan(''), 3000);
  };

  return (
    <main className="wrap">
      {boom && <Confetti />}
      <header className="head">
        <div><h1>KKN 39 Tepus</h1><p className="mu">Kelompok B · Dashboard Program Kerja</p></div>
        <div className="row wrapr">
          <button type="button" className="btn" onClick={toggleTheme} aria-label="Ganti tema tampilan">
            {theme === 'dark' ? 'Mode Terang' : 'Mode Gelap'}
          </button>
          <button className="btn" onClick={() => file.current.click()}>Impor</button>
          <input ref={file} type="file" accept=".json,.xlsx,.xls" hidden onChange={impor} />
          <button className="btn" onClick={csv}>CSV</button>
          <button className="btn" onClick={() => unduh(JSON.stringify(d, null, 1), 'cadangan-kkn-tepus.json', 'application/json')}>Cadangan</button>
          <button className="btn" onClick={() => (konfirm ? (reset(), setKonfirm(false)) : setKonfirm(true))}>{konfirm ? 'Klik lagi: reset' : 'Reset'}</button>
        </div>
      </header>
      {pesan && <p className="warn">{pesan}</p>}
      <section className="stats">
        <div className="card big"><span className="mu">Progres proker</span><b>{pct}%</b>
          <div className="bar"><i style={{ width: pct + '%' }} /></div><span className="mu">{selesai} dari {total} selesai</span></div>
        <div className="card"><span className="mu">Sedang berjalan</span><b>{proses}</b></div>
        <div className="card"><span className="mu">Streak logbook</span><b>{sk} 🔥</b><span className="mu">hari berturut-turut</span></div>
        <div className="card"><span className="mu">Rata-rata hadir</span><b>{rata}%</b><span className="mu">{aktif} hari absensi</span></div>
      </section>
      {badges.length > 0 && <div className="row wrapr badges">{badges.map((b) => <span key={b} className="badge2">{b}</span>)}</div>}
      <nav className="tabs">{TABS.map(([k, l]) => (<button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>))}</nav>
      {tab === 'dashboard' && <Dashboard d={d} setD={setD} onNavigate={setTab} />}
      {tab === 'proker' && <Proker d={d} setD={setD} onDone={fire} />}
      {tab === 'kalender' && <Kalender d={d} setD={setD} />}
      {tab === 'progres' && <Progres d={d} setD={setD} />}
      {tab === 'absensi' && <Absensi d={d} setD={setD} />}
    </main>
  );
}
