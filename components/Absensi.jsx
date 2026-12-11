import { hadirPct } from '../lib/useStore';

export default function Absensi({ d, setD }) {
  const { per } = hadirPct(d);
  const toggle = (i, j) =>
    setD({ ...d, ab: d.ab.map((r, a) => (a === i ? r.map((v, b) => (b === j ? (v ? '' : '√') : v)) : r)) });
  return (
    <div className="scroll">
      <table className="ab">
        <thead><tr>{d.ab[0].map((h, j) => <th key={j}>{h}</th>)}<th>%</th></tr></thead>
        <tbody>
          {d.ab.slice(1).map((r, i) => (
            <tr key={i}>
              {r.map((v, j) => j === 0 ? <td key={j} className="nm">{v}</td> : (
                <td key={j} className={'c ' + (v ? 'on' : '')} onClick={() => toggle(i + 1, j)}>{v}</td>
              ))}
              <td className="pc"><b>{per[i]}%</b></td>
            </tr>
          ))}
        </tbody>
        <tfoot><tr><td className="nm">Hadir/hari</td>
          {d.ab[0].slice(1).map((_, j) => <td key={j}>{d.ab.slice(1).filter((r) => r[j + 1]).length}</td>)}<td /></tr></tfoot>
      </table>
    </div>
  );
}
