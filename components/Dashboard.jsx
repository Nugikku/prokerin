'use client';
import { useMemo, useState } from 'react';

const DEFAULT_CATEGORIES = [
  'Pendidikan',
  'Kesehatan',
  'Lingkungan',
  'Humas & Publikasi',
  'Logistik',
  'Internal Organisasi',
];

const emptyScheduleForm = {
  title: '',
  organization: '',
  description: '',
  period: '',
};

const emptyItemForm = {
  title: '',
  category: '',
  date: '',
  time: '',
  pic: '',
  notes: '',
};

export default function Dashboard({ d, setD, onNavigate }) {
  const schedules = Array.isArray(d.customSchedules) ? d.customSchedules : [];
  const categories = Array.isArray(d.customCategories) && d.customCategories.length > 0
    ? d.customCategories
    : DEFAULT_CATEGORIES;

  const [selectedId, setSelectedId] = useState(schedules[0]?.id || null);
  const [filterCat, setFilterCat] = useState('Semua');
  const [scheduleForm, setScheduleForm] = useState(emptyScheduleForm);
  const [itemForm, setItemForm] = useState({ ...emptyItemForm, category: categories[0] || '' });
  const [newCategory, setNewCategory] = useState('');
  const [formError, setFormError] = useState('');
  const [itemError, setItemError] = useState('');

  const activeSchedule = useMemo(
    () => schedules.find((s) => s.id === selectedId) || schedules[0] || null,
    [schedules, selectedId]
  );

  const persist = (nextSchedules, nextCategories = categories) => {
    setD({
      ...d,
      customSchedules: nextSchedules,
      customCategories: nextCategories,
    });
  };

  const handleCreateSchedule = (e) => {
    e.preventDefault();
    const title = scheduleForm.title.trim();
    if (!title) {
      setFormError('Nama jadwal wajib diisi.');
      return;
    }
    const created = {
      id: `sch-${Date.now()}`,
      title,
      organization: scheduleForm.organization.trim(),
      description: scheduleForm.description.trim(),
      period: scheduleForm.period.trim(),
      createdAt: new Date().toISOString().slice(0, 10),
      items: [],
    };
    const next = [created, ...schedules];
    persist(next);
    setSelectedId(created.id);
    setScheduleForm(emptyScheduleForm);
    setFormError('');
  };

  const handleDeleteSchedule = (id) => {
    const next = schedules.filter((s) => s.id !== id);
    persist(next);
    if (selectedId === id) {
      setSelectedId(next[0]?.id || null);
    }
  };

  const handleAddCategory = (e) => {
    e.preventDefault();
    const cat = newCategory.trim();
    if (!cat) return;
    if (categories.some((c) => c.toLowerCase() === cat.toLowerCase())) {
      setNewCategory('');
      return;
    }
    const nextCats = [...categories, cat];
    persist(schedules, nextCats);
    setItemForm((prev) => ({ ...prev, category: cat }));
    setNewCategory('');
  };

  const handleAddItem = (e) => {
    e.preventDefault();
    if (!activeSchedule) return;
    const title = itemForm.title.trim();
    if (!title) {
      setItemError('Nama kegiatan atau proker wajib diisi.');
      return;
    }
    const newItem = {
      id: `itm-${Date.now()}`,
      title,
      category: itemForm.category || categories[0] || 'Umum',
      date: itemForm.date,
      time: itemForm.time.trim(),
      pic: itemForm.pic.trim(),
      notes: itemForm.notes.trim(),
      done: false,
    };
    const nextSchedules = schedules.map((s) =>
      s.id === activeSchedule.id ? { ...s, items: [...s.items, newItem] } : s
    );
    persist(nextSchedules);
    setItemForm({ ...emptyItemForm, category: itemForm.category || categories[0] || '' });
    setItemError('');
  };

  const handleToggleItem = (itemId) => {
    if (!activeSchedule) return;
    const nextSchedules = schedules.map((s) =>
      s.id === activeSchedule.id
        ? {
            ...s,
            items: s.items.map((it) => (it.id === itemId ? { ...it, done: !it.done } : it)),
          }
        : s
    );
    persist(nextSchedules);
  };

  const handleDeleteItem = (itemId) => {
    if (!activeSchedule) return;
    const nextSchedules = schedules.map((s) =>
      s.id === activeSchedule.id
        ? { ...s, items: s.items.filter((it) => it.id !== itemId) }
        : s
    );
    persist(nextSchedules);
  };

  const filteredItems = useMemo(() => {
    if (!activeSchedule) return [];
    if (filterCat === 'Semua') return activeSchedule.items;
    return activeSchedule.items.filter((it) => it.category === filterCat);
  }, [activeSchedule, filterCat]);

  const activeCategoriesInSchedule = useMemo(() => {
    if (!activeSchedule) return [];
    const set = new Set(activeSchedule.items.map((it) => it.category).filter(Boolean));
    return ['Semua', ...Array.from(set)];
  }, [activeSchedule]);

  const conflictCount = useMemo(() => {
    const slotMap = new Map();
    let conflicts = 0;
    schedules.forEach((sch) => {
      sch.items.forEach((it) => {
        if (!it.date || !it.time) return;
        const key = `${it.date}|${it.time.trim().toLowerCase()}`;
        slotMap.set(key, (slotMap.get(key) || 0) + 1);
      });
    });
    slotMap.forEach((count) => {
      if (count > 1) conflicts += count - 1;
    });
    return conflicts;
  }, [schedules]);

  return (
    <section className="dash-shell" aria-label="Dashboard Jadwal Khusus">
      <div className="card dash-panel" style={{ marginBottom: 16 }}>
        <div className="dash-panel-head">
          <div>
            <h2>Otomasi Penjadwalan Prokerin</h2>
            <p className="mu">
              Lebih efisien dari spreadsheet: relasi kategori otomatis, deteksi bentrok jadwal, dan pemantauan progres real-time tanpa rumus manual.
            </p>
          </div>
          <span className="cat-tag">
            {conflictCount > 0 ? `${conflictCount} potensi bentrok jadwal` : 'Jadwal bebas bentrok'}
          </span>
        </div>
      </div>
      <div className="dash-grid">
        {/* Kolom Kiri: Daftar Jadwal Khusus & Susunan Isi */}
        <div className="dash-main">
          <div className="card dash-panel">
            <div className="dash-panel-head">
              <div>
                <h2>Jadwal Khusus Saya</h2>
                <p className="mu">
                  Kelola jadwal lintas organisasi atau kegiatan dengan kategori proker yang fleksibel.
                </p>
              </div>
              {onNavigate && (
                <button
                  type="button"
                  className="btn"
                  onClick={() => onNavigate('proker')}
                >
                  Buka Daftar Proker
                </button>
              )}
            </div>

            {schedules.length === 0 ? (
              <div className="empty-box" role="status">
                <h3>Belum ada jadwal khusus</h3>
                <p className="mu">
                  Mulai dengan membuat jadwal kosong di panel sebelah, lalu susun kategori dan kegiatan sesuai kebutuhan organisasi Anda.
                </p>
              </div>
            ) : (
              <div className="sch-list" role="list">
                {schedules.map((sch) => {
                  const isSelected = activeSchedule?.id === sch.id;
                  const doneCount = sch.items.filter((i) => i.done).length;
                  return (
                    <div
                      key={sch.id}
                      role="listitem"
                      className={`sch-item ${isSelected ? 'is-active' : ''}`}
                    >
                      <button
                        type="button"
                        className="sch-select"
                        onClick={() => {
                          setSelectedId(sch.id);
                          setFilterCat('Semua');
                        }}
                        aria-current={isSelected ? 'true' : undefined}
                      >
                        <div className="sch-title-row">
                          <strong>{sch.title}</strong>
                          <span className="sch-count">
                            {doneCount}/{sch.items.length} selesai
                          </span>
                        </div>
                        <div className="sch-meta">
                          {sch.organization && <span>{sch.organization}</span>}
                          {sch.period && <span>{sch.period}</span>}
                        </div>
                      </button>
                      <button
                        type="button"
                        className="x sch-del"
                        aria-label={`Hapus jadwal ${sch.title}`}
                        onClick={() => handleDeleteSchedule(sch.id)}
                      >
                        ×
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Detail & Susunan Kegiatan Jadwal Terpilih */}
          {activeSchedule && (
            <div className="card dash-panel">
              <div className="dash-panel-head">
                <div>
                  <h2>{activeSchedule.title}</h2>
                  <p className="mu">
                    {activeSchedule.organization || 'Organisasi / Umum'}
                    {activeSchedule.period ? ` · ${activeSchedule.period}` : ''}
                  </p>
                  {activeSchedule.description && (
                    <p className="sch-desc">{activeSchedule.description}</p>
                  )}
                </div>
              </div>

              {/* Filter Kategori */}
              {activeCategoriesInSchedule.length > 1 && (
                <div className="row wrapr" role="group" aria-label="Filter kategori kegiatan">
                  {activeCategoriesInSchedule.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      className={`chip ${filterCat === cat ? 'on' : ''}`}
                      onClick={() => setFilterCat(cat)}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              )}

              {/* Form Tambah Susunan Kegiatan */}
              <form className="item-form" onSubmit={handleAddItem} noValidate>
                <div className="item-form-grid">
                  <div className="field">
                    <label htmlFor="item-title">Nama Kegiatan / Proker</label>
                    <input
                      id="item-title"
                      type="text"
                      placeholder="Contoh: Rapat Koordinasi Divisi"
                      value={itemForm.title}
                      onChange={(e) => setItemForm({ ...itemForm, title: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="item-cat">Kategori</label>
                    <select
                      id="item-cat"
                      value={itemForm.category}
                      onChange={(e) => setItemForm({ ...itemForm, category: e.target.value })}
                    >
                      {categories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label htmlFor="item-date">Tanggal</label>
                    <input
                      id="item-date"
                      type="date"
                      value={itemForm.date}
                      onChange={(e) => setItemForm({ ...itemForm, date: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="item-time">Waktu</label>
                    <input
                      id="item-time"
                      type="text"
                      placeholder="09:00 - 11:00"
                      value={itemForm.time}
                      onChange={(e) => setItemForm({ ...itemForm, time: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="item-pic">Penanggung Jawab</label>
                    <input
                      id="item-pic"
                      type="text"
                      placeholder="Nama PIC / Divisi"
                      value={itemForm.pic}
                      onChange={(e) => setItemForm({ ...itemForm, pic: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="item-notes">Catatan</label>
                    <input
                      id="item-notes"
                      type="text"
                      placeholder="Lokasi atau perlengkapan"
                      value={itemForm.notes}
                      onChange={(e) => setItemForm({ ...itemForm, notes: e.target.value })}
                    />
                  </div>
                </div>
                {itemError && <p className="warn" role="alert">{itemError}</p>}
                <div className="row between wrapr">
                  <button type="submit" className="btn pri">
                    Tambah ke Susunan
                  </button>
                </div>
              </form>

              {/* Daftar Susunan */}
              {filteredItems.length === 0 ? (
                <div className="empty-box compact" role="status">
                  <p className="mu">
                    {activeSchedule.items.length === 0
                      ? 'Jadwal ini masih kosong. Tambahkan kegiatan pertama di atas.'
                      : 'Tidak ada kegiatan pada kategori ini.'}
                  </p>
                </div>
              ) : (
                <ul className="agenda-list">
                  {filteredItems.map((it) => (
                    <li key={it.id} className={`agenda-row ${it.done ? 'is-done' : ''}`}>
                      <label className="agenda-check">
                        <input
                          type="checkbox"
                          checked={it.done}
                          onChange={() => handleToggleItem(it.id)}
                        />
                        <span className="agenda-body">
                          <span className="agenda-top">
                            <span className="agenda-title">{it.title}</span>
                            <span className="cat-tag">{it.category}</span>
                          </span>
                          <span className="agenda-sub mu">
                            {[it.date, it.time, it.pic ? `PIC: ${it.pic}` : '', it.notes]
                              .filter(Boolean)
                              .join(' · ') || 'Belum ada detail waktu'}
                          </span>
                        </span>
                      </label>
                      <button
                        type="button"
                        className="x"
                        aria-label={`Hapus ${it.title}`}
                        onClick={() => handleDeleteItem(it.id)}
                      >
                        ×
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* Kolom Kanan: Pembuatan Awal Jadwal (Kosong) & Kategori Kustom */}
        <aside className="dash-aside">
          <div className="card dash-panel">
            <h2>Buat Jadwal Baru</h2>
            <p className="mu">
              Mulai dari kerangka kosong. Cocok untuk KKN, kepanitiaan, komunitas, atau agenda pribadi.
            </p>
            <form className="stack-form" onSubmit={handleCreateSchedule} noValidate>
              <div className="field">
                <label htmlFor="sch-title">Nama Jadwal</label>
                <input
                  id="sch-title"
                  type="text"
                  placeholder="Contoh: Agenda Kerja Triwulan I"
                  value={scheduleForm.title}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, title: e.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="sch-org">Organisasi / Konteks</label>
                <input
                  id="sch-org"
                  type="text"
                  placeholder="Contoh: BEM, Karang Taruna, Tim Proyek"
                  value={scheduleForm.organization}
                  onChange={(e) =>
                    setScheduleForm({ ...scheduleForm, organization: e.target.value })
                  }
                />
              </div>
              <div className="field">
                <label htmlFor="sch-period">Periode</label>
                <input
                  id="sch-period"
                  type="text"
                  placeholder="Contoh: Januari - Maret 2027"
                  value={scheduleForm.period}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, period: e.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="sch-desc">Deskripsi Singkat</label>
                <textarea
                  id="sch-desc"
                  rows={2}
                  placeholder="Tujuan atau catatan umum jadwal"
                  value={scheduleForm.description}
                  onChange={(e) =>
                    setScheduleForm({ ...scheduleForm, description: e.target.value })
                  }
                />
              </div>
              {formError && <p className="warn" role="alert">{formError}</p>}
              <button type="submit" className="btn pri full-btn">
                Buat Jadwal Kosong
              </button>
            </form>
          </div>

          <div className="card dash-panel">
            <h3>Kategori Proker</h3>
            <p className="mu">
              Tambahkan kategori sesuai kebutuhan agar setiap susunan jadwal terkelompok rapi.
            </p>
            <form className="row" onSubmit={handleAddCategory}>
              <input
                type="text"
                className="grow"
                aria-label="Nama kategori baru"
                placeholder="Tambah kategori baru..."
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
              />
              <button type="submit" className="btn">
                Tambah
              </button>
            </form>
            <div className="cat-pool">
              {categories.map((cat) => (
                <span key={cat} className="cat-tag">
                  {cat}
                </span>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
