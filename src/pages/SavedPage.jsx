import { Link } from 'react-router';
import { useProgress } from '../app/ProgressProvider.jsx';
import { Formula, Ja } from '../components/Japanese.jsx';
import { Lines } from '../components/Lines.jsx';
import { PageTitle } from '../components/PageTitle.jsx';
import { conversations } from '../data/conversations/index.js';
import { entryById } from '../data/dictionary.js';
import { kanjiById } from '../data/kanji/index.js';
import { lessonPatternById } from '../data/lessons/index.js';
import { toggleSaved } from '../domain/progress.js';

// Mengubah id simpanan menjadi isi baris. null jika materinya sudah tidak ada di situs.
function describe(id) {
  const [kind, ref] = [id.slice(0, 2), id.slice(2)];
  if (kind === 'w:') { const w = entryById[ref]; return w && { group: 'Kosakata', to: `/kamus/${encodeURIComponent(ref)}`, name: w.kana, title: <Ja>{w.kana}</Ja>, text: w.arti }; }
  if (kind === 'p:') { const p = lessonPatternById[ref]; return p && { group: 'Pola kalimat', to: `/pelajaran/${p.lesson.number}/${ref}`, name: p.pattern.rumus, title: <Formula text={p.pattern.rumus} />, text: `Bab ${p.lesson.number}, ${p.pattern.arti.replaceAll('\n', ', ')}` }; }
  if (kind === 'c:') { const c = conversations.find(x => x.id === ref); return c && { group: 'Percakapan', to: `/pelajaran/percakapan/${c.slug}`, name: c.title, title: c.title, text: `Cocok setelah Bab ${c.after}` }; }
  const k = kanjiById[id];
  return k && { group: 'Kanji', to: `/kanji/huruf/${id}`, name: id, title: <Ja>{id}</Ja>, text: k.arti };
}

export function SavedPage() {
  const { progress, update } = useProgress();
  const items = Object.entries(progress.saved).sort((a, b) => b[1] - a[1]).map(([id]) => ({ id, ...describe(id) })).filter(x => x.group);
  const remove = id => {
    update(old => toggleSaved(old, id, Date.now()));
    document.querySelector('main h1')?.focus({ preventScroll: true });
  };
  return (
    <>
      <PageTitle jp="ほぞん">Tersimpan</PageTitle>
      {items.length === 0 ? (
        <>
          <p><Lines text={'Belum ada materi yang disimpan\nTekan tombol simpan di halaman kata, kanji, pola kalimat, atau percakapan'} /></p>
          <div className="actions"><Link className="btn primary" to="/kamus">Cari kata di kamus</Link><Link className="btn" to="/kanji">Buka Kanji</Link></div>
        </>
      ) : ['Kosakata', 'Kanji', 'Pola kalimat', 'Percakapan'].map(g => {
        const own = items.filter(x => x.group === g);
        return own.length > 0 && (
          <section className="section" key={g}>
            <h2>{g} ({own.length})</h2>
            <ul className="column saved">
              {own.map(x => <li key={x.id}><Link to={x.to}><strong>{x.title}</strong><span>{x.text}</span></Link><button type="button" className="btn" aria-label={`Hapus ${x.name} dari simpanan`} onClick={() => remove(x.id)}>Hapus</button></li>)}
            </ul>
          </section>
        );
      })}
      <p className="small muted">Simpanan hanya ada di browser ini dan ikut dalam file progres di <Link to="/pengaturan">Pengaturan</Link></p>
    </>
  );
}
