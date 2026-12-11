export async function importExcel(file) {
  const X = await import('xlsx');
  const wb = X.read(await file.arrayBuffer());
  const rows = (n) => (wb.Sheets[n] ? X.utils.sheet_to_json(wb.Sheets[n], { header: 1, defval: '' }) : null);
  const out = {};
  const pk = rows('All Proker');
  if (pk) out.pk = pk.filter((r) => r[0]).map((r, i) => {
    const notes = r.slice(1, 4).map((s) => String(s).trim()).filter((s) => s && !/^(CPMK|CMPK)/i.test(s));
    const c = notes.join(' | '), u = c.toUpperCase();
    let s = notes.length ? 'Terjadwal' : 'Belum';
    if (u.includes('GANTI')) s = 'Diganti';
    if (u.includes('DONE')) s = 'Selesai'; else if (/PROSES|ONPROGRES/.test(u)) s = 'Proses';
    return { id: i + 1, n: String(r[0]).trim(), c, s };
  });
  const pg = rows('Progres');
  if (pg) out.pg = pg.slice(1).filter((r) => r[0]).map((r) => ({
    d: String(r[0]).trim(),
    i: String(r[1]).split(/\s*\d+\.\s+/).map((s) => s.trim()).filter(Boolean),
  }));
  const ab = rows('Absensi');
  if (ab && ab.length) out.ab = ab.map((r) => r.map((v) => (typeof v === 'number' ? v : String(v))));
  return out;
}
