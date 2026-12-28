import { Link } from 'react-router';
import { useProgress } from '../app/ProgressProvider.jsx';
import { scripts } from '../data/kana.js';
import { levels, MODES } from '../data/kanji/index.js';
import { lessons } from '../data/lessons/index.js';
import { vocabulary, wordById } from '../data/vocabulary.js';
import { PageTitle } from '../components/PageTitle.jsx';
import { dayKey, patternStatus } from '../domain/progress.js';
import { Lines } from '../components/Lines.jsx';

const DAYS = 14;

export function ResultsPage() {
  const { progress } = useProgress();
  const today = new Date();
  const recent = Array.from({ length: DAYS }, (_, i) => {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - (DAYS - 1 - i));
    return { date, count: progress.days[dayKey(date)] || 0 };
  });
  const max = Math.max(...recent.map(d => d.count), 1);
  const total = Object.values(progress.days).reduce((a, b) => a + b, 0);

  if (total === 0) return (
    <>
      <PageTitle jp="きろく">Hasil Belajar</PageTitle>
      <p><Lines text={'Belum ada catatan\nHasilmu muncul di sini setelah menjawab soal pertama atau berlatih kartu'} /></p>
      <Link className="btn primary fit" to="/pelajaran">Buka pelajaran</Link>
    </>
  );
  return (
    <>
      <PageTitle jp="きろく">Hasil Belajar</PageTitle>
      <section className="section">
        <h2>Pelajaran dan kosakata</h2>
        <dl className="vocab single">
          {lessons.map(l => <div key={l.number}><dt>Bab {l.number}: {l.subtitle}</dt><dd>{l.patterns.filter(p => patternStatus(progress, p.id) === 'selesai').length} dari {l.patterns.length} pola selesai</dd></div>)}
          {Object.values(scripts).map(s => { const items = s.groups.flatMap(g => g.items); return <div key={s.id}><dt>{s.name}</dt><dd>{items.filter(i => progress.kana[i.id]).length} dari {items.length} bunyi pernah dilatih</dd></div>; })}
          {levels.map(l => <div key={l.id}><dt>Kanji {l.name}</dt><dd>{l.items.filter(k => MODES.every(m => progress.kanji[`${k.id}:${m}`])).length} dari {l.items.length} kanji pernah dilatih</dd></div>)}
          <div><dt>Ujian latihan</dt><dd>{progress.exams.length ? <Link to="/ujian">{progress.exams.length} ujian selesai</Link> : 'Belum pernah'}</dd></div>
          <div><dt>Kosakata</dt><dd>{Object.keys(progress.cards).filter(id => wordById[id]).length} dari {vocabulary.length.toLocaleString('id-ID')} kata pernah dilatih</dd></div>
          <div><dt>Hari belajar</dt><dd>{Object.keys(progress.days).length} hari</dd></div>
        </dl>
      </section>
      <section className="section">
        <h2>Jawaban dalam {DAYS} hari terakhir</h2>
        <ol className="bars">
          {recent.map(({ date, count }) => (
            <li key={date.getTime()}>
              <span className="sr-only">{date.toLocaleDateString('id-ID', { day: 'numeric', month: 'long' })}: {count} jawaban</span>
              <span aria-hidden="true" className="bar-count">{count || ''}</span>
              <span aria-hidden="true" className="bar" style={{ height: `${(count / max) * 120}px` }} />
              <span aria-hidden="true" className="bar-day">{date.getDate()}</span>
            </li>
          ))}
        </ol>
        <p className="small muted">Jumlah soal dan kartu yang kamu jawab setiap hari, termasuk percobaan ulang</p>
      </section>
    </>
  );
}
