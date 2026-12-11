export default function Progres({ d, setD }) {
  const upd = (i, p) => setD({ ...d, pg: d.pg.map((x, j) => (j === i ? { ...x, ...p } : x)) });
  const add = () => setD({ ...d, pg: [...d.pg, { d: 'Hari baru', i: [] }] });
  return (
    <div className="grid">
      {d.pg.map((x, i) => (
        <div key={i} className={'card day ' + (x.i.length ? 'filled' : '')}>
          <div className="row between">
            <input className="plain" value={x.d} onChange={(e) => upd(i, { d: e.target.value })} />
            <span className="badge">{x.i.length} kegiatan</span>
          </div>
          <textarea rows={Math.max(3, x.i.length + 1)} placeholder="Satu baris = satu kegiatan"
            value={x.i.join('\n')} onChange={(e) => upd(i, { i: e.target.value.split('\n') })}
            onBlur={() => upd(i, { i: x.i.map((s) => s.trim()).filter(Boolean) })} />
        </div>
      ))}
      <button className="btn" onClick={add}>+ Tambah hari</button>
    </div>
  );
}
