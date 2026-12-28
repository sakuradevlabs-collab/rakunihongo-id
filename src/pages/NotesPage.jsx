import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { useProgress } from '../app/ProgressProvider.jsx';
import { Lines } from '../components/Lines.jsx';
import { PageTitle } from '../components/PageTitle.jsx';
import { conversations } from '../data/conversations/index.js';
import { lessons } from '../data/lessons/index.js';
import { deleteNote, saveNote } from '../domain/progress.js';

const LIMIT = 5000;
const LINKS = {
  hiragana: ['Hiragana', '/pelajaran/kana/hiragana'], katakana: ['Katakana', '/pelajaran/kana/katakana'], kanji: ['Kanji', '/kanji'],
  ...Object.fromEntries(lessons.map(l => [`bab-${l.number}`, [`Bab ${l.number}: ${l.subtitle}`, `/pelajaran/${l.number}`]])),
  ...Object.fromEntries(conversations.map(c => [`percakapan-${c.slug}`, [`Percakapan: ${c.title}`, `/pelajaran/percakapan/${c.slug}`]])),
};
const blank = (link = '') => ({ id: null, title: '', text: '', link });
// Tulisan yang belum disimpan tetap ada saat pelajar membuka halaman lain di situs.
let draft = null;
const date = at => new Date(at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

export function NotesPage() {
  const { progress, update } = useProgress();
  const [params, setParams] = useSearchParams();
  const filter = LINKS[params.get('materi')] ? params.get('materi') : '';
  const [form, setForm] = useState(() => draft ?? blank(filter));
  const [query, setQuery] = useState('');
  const [asking, setAsking] = useState(null); // { kind: 'hapus' | 'ganti', id }
  const [message, setMessage] = useState('');
  const field = useRef(null);
  const original = form.id ? progress.notes[form.id] : null;
  const dirty = original ? ['title', 'text', 'link'].some(k => form[k] !== original[k]) : !!(form.title.trim() || form.text.trim());

  useEffect(() => { draft = dirty ? form : null; }, [form, dirty]);
  useEffect(() => {
    if (!dirty) return;
    const warn = e => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const change = (key, value) => { setMessage(''); setForm({ ...form, [key]: value }); };
  const save = e => {
    e.preventDefault();
    if (!form.text.trim()) { setMessage('Isi catatannya dulu, lalu simpan'); field.current.focus(); return; }
    const now = Date.now();
    update(old => saveNote(old, form.id ?? `n${now}`, form, now));
    setMessage(form.id ? 'Perubahan disimpan' : 'Catatan disimpan');
    setForm(blank(filter));
  };
  const edit = id => { setAsking(null); setMessage(''); setForm({ id, ...progress.notes[id] }); field.current.focus(); };
  const remove = id => {
    update(old => deleteNote(old, id));
    if (form.id === id) setForm(blank(filter));
    setAsking(null); setMessage('Catatan dihapus');
    document.querySelector('main h1')?.focus({ preventScroll: true });
  };
  const all = Object.entries(progress.notes).map(([id, n]) => ({ id, ...n })).sort((a, b) => b.at - a.at);
  const q = query.trim().toLowerCase();
  const shown = all.filter(n => (!filter || n.link === filter) && (!q || `${n.title} ${n.text}`.toLowerCase().includes(q)));
  const linkOptions = Object.entries(LINKS).map(([k, [name]]) => <option key={k} value={k}>{name}</option>);

  return (
    <div className="narrow">
      <PageTitle jp="ノート">Catatan Saya</PageTitle>
      <form className="section note-form" onSubmit={save}>
        <h2>{form.id ? 'Ubah catatan' : 'Catatan baru'}</h2>
        <label>Judul (boleh kosong)<input type="text" maxLength="100" value={form.title} onChange={e => change('title', e.target.value)} /></label>
        <label>Isi catatan<textarea ref={field} rows="5" maxLength={LIMIT} value={form.text} onChange={e => change('text', e.target.value)} /></label>
        <label>Hubungkan dengan materi<select value={form.link} onChange={e => change('link', e.target.value)}><option value="">Tidak dihubungkan</option>{linkOptions}</select></label>
        <div className="actions">
          <button className="btn primary">{form.id ? 'Simpan perubahan' : 'Simpan catatan'}</button>
          {form.id && <button type="button" className="btn" onClick={() => { setMessage(''); setForm(blank(filter)); }}>Batal mengubah</button>}
        </div>
        <p role="status">{message}</p>
      </form>
      <section className="section">
        <h2>Semua catatan ({all.length})</h2>
        {all.length > 0 && (
          <div className="filters">
            <label>Materi<select value={filter} onChange={e => setParams(e.target.value ? { materi: e.target.value } : {}, { replace: true })}><option value="">Semua materi</option>{linkOptions}</select></label>
            <label>Cari catatan<input type="search" value={query} onChange={e => setQuery(e.target.value)} /></label>
          </div>
        )}
        {shown.length === 0 && <p className="muted">{all.length ? 'Tidak ada catatan yang cocok' : 'Catatan yang kamu simpan muncul di sini'}</p>}
        <ul className="notes">
          {shown.map(n => {
            const name = n.title || n.text.split('\n')[0].slice(0, 40);
            return (
              <li key={n.id}>
                {n.title && <h3>{n.title}</h3>}
                <p className="note-text">{n.text}</p>
                <p className="small muted">{date(n.at)}{LINKS[n.link] && <>, <Link to={LINKS[n.link][1]}>{LINKS[n.link][0]}</Link></>}</p>
                {asking?.id === n.id ? (
                  <div className="feedback no" role="alertdialog" aria-label="Konfirmasi">
                    <p><Lines text={asking.kind === 'hapus' ? 'Catatan ini akan dihapus dan tidak bisa dikembalikan\nLanjutkan?' : 'Tulisan yang belum disimpan di atas akan hilang\nUbah catatan ini?'} /></p>
                    <div className="actions"><button type="button" className="btn danger" onClick={() => asking.kind === 'hapus' ? remove(n.id) : edit(n.id)}>{asking.kind === 'hapus' ? 'Hapus catatan' : 'Buang tulisan itu'}</button><button type="button" autoFocus className="btn" onClick={() => setAsking(null)}>Batal</button></div>
                  </div>
                ) : (
                  <div className="actions">
                    <button type="button" className="btn" aria-label={`Ubah catatan ${name}`} onClick={() => dirty && form.id !== n.id ? setAsking({ kind: 'ganti', id: n.id }) : edit(n.id)}>Ubah</button>
                    <button type="button" className="btn" aria-label={`Hapus catatan ${name}`} onClick={() => setAsking({ kind: 'hapus', id: n.id })}>Hapus</button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
        <p className="small muted">Catatan hanya ada di browser ini dan ikut dalam file progres di <Link to="/pengaturan">Pengaturan</Link></p>
      </section>
    </div>
  );
}
