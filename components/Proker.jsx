import { useState } from 'react';
import { STATUS } from '../lib/useStore';
import { bentrok } from '../lib/schedule';

export default function Proker({ d, setD, onDone }) {
  const [q, setQ] = useState('');
  const [flt, setFlt] = useState('');
  const [view, setView] = useState('tabel');
  const bt = bentrok(d.pk), nama = d.ab.slice(1).map((r) => r[0]);
  const upd = (id, p) => {
    const x = d.pk.find((v) => v.id === id);
    if (p.s === 'Selesai' && x.s !== 'Selesai') onDone();
    setD({ ...d, pk: d.pk.map((v) => (v.id === id ? { ...v, ...p } : v)) });
  };
  const del = (id) => setD({ ...d, pk: d.pk.filter((x) => x.id !== id) });
  const add = () => setD({ ...d, pk: [...d.pk, { id: Date.now(), n: 'Proker baru', c: '', s: 'Belum' }] });
  const list = d.pk.filter((x) => (!flt || x.s === flt) && (x.n + x.c + (x.pj || '')).toLowerCase().includes(q.toLowerCase()));
  const cnt = (s) => d.pk.filter((x) => x.s === s).length;

  return (
    <>
      <div className="row wrapr">
        <input className="grow" placeholder="Cari proker, catatan, atau PJ…" value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="btn" onClick={() => setView(view === 'tabel' ? 'kanban' : 'tabel')}>Tampilan: {view === 'tabel' ? 'Tabel' : 'Kanban'}</button>
        <button className="btn pri" onClick={add}>+ Proker</button>
      </div>
      <div className="row wrapr chips">
        {['', ...STATUS].map((s) => (
          <button key={s} className={'chip ' + (flt === s ? 'on' : '')} onClick={() => setFlt(s)}>{s || 'Semua'} {s ? cnt(s) : d.pk.length}</button>
        ))}
      </div>
      {view === 'tabel' ? (
        <div className="scroll">
          <table style={{ minWidth: 980 }}>
            <thead><tr><th>#</th><th>Proker</th><th>Status</th><th>Tanggal</th><th>Jam</th><th>PJ</th><th>Catatan</th><th /></tr></thead>
            <tbody>
              {list.map((x, i) => (
                <tr key={x.id} className={bt.has(x.id) ? 'bt-row' : ''}>
                  <td>{i + 1}</td>
                  <td><textarea rows={2} value={x.n} onChange={(e) => upd(x.id, { n: e.target.value })} /></td>
                  <td className={'s-' + x.s}><select value={x.s} onChange={(e) => upd(x.id, { s: e.target.value })}>{STATUS.map((s) => <option key={s}>{s}</option>)}</select></td>
                  <td><input type="date" value={x.tgl || ''} onChange={(e) => upd(x.id, { tgl: e.target.value })} /></td>
                  <td><input type="time" value={x.jam || ''} onChange={(e) => upd(x.id, { jam: e.target.value })} /></td>
                  <td><select value={x.pj || ''} onChange={(e) => upd(x.id, { pj: e.target.value })}><option value="">—</option>{nama.map((s) => <option key={s}>{s}</option>)}</select></td>
                  <td><textarea rows={2} value={x.c} onChange={(e) => upd(x.id, { c: e.target.value })} /></td>
                  <td><button className="x" title="Hapus" onClick={() => del(x.id)}>×</button></td>
                </tr>
              ))}
            </tbody>
          </table>
          {!list.length && <p className="mu pad">Tidak ada proker yang cocok.</p>}
        </div>
      ) : (
        <div className="kanban">
          {STATUS.map((s) => (
            <div key={s} className="col" onDragOver={(e) => e.preventDefault()} onDrop={(e) => upd(+e.dataTransfer.getData('id'), { s })}>
              <h3 className={'s-' + s}>{s} <span>{list.filter((x) => x.s === s).length}</span></h3>
              {list.filter((x) => x.s === s).map((x) => (
                <div key={x.id} className="kcard" draggable onDragStart={(e) => e.dataTransfer.setData('id', x.id)}>
                  <p>{x.n}</p>
                  {(x.tgl || x.pj) && <small className="mu">{[x.tgl, x.jam, x.pj].filter(Boolean).join(' · ')}</small>}
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </>
  );
}
