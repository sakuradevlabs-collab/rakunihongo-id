import { Link, useParams } from 'react-router';
import { useProgress } from '../app/ProgressProvider.jsx';
import { Formula, KanaCells, Ja } from '../components/Japanese.jsx';
import { Stamp } from '../components/Stamp.jsx';
import { lessons } from '../data/lessons/index.js';
import { nextPattern, patternStatus } from '../domain/progress.js';
import { NotFoundPage } from './NotFoundPage.jsx';
import { Lines } from '../components/Lines.jsx';

const LABEL = { baru: 'Belum mulai', sedang: 'Sedang dipelajari', selesai: 'Selesai' };

export function ChapterPage() {
  const { bab } = useParams();
  const { progress } = useProgress();
  const lesson = lessons.find(l => String(l.number) === bab);
  if (!lesson) return <NotFoundPage />;
  const notes = Object.values(progress.notes).filter(n => n.link === `bab-${bab}`).length;
  const next = nextPattern(progress, lesson.patterns.map(p => p.id));
  return (
    <>
      <Link className="back" to="/pelajaran">‹ Semua pelajaran</Link>
      <h1 tabIndex="-1">Bab {lesson.number}: {lesson.subtitle}</h1>
      <KanaCells text={lesson.title} />
      {next ? <Link className="btn primary fit" to={`/pelajaran/${bab}/${next}`}>{patternStatus(progress, next) === 'sedang' ? 'Lanjutkan belajar' : 'Mulai pola berikutnya'}</Link>
        : <div className="done-line"><Stamp label={`Hanamaru: Bab ${bab} selesai`} /><p>Semua pola sudah dipelajari, jaga ingatan lewat <Link to="/ulangan">ulangan</Link></p></div>}
      <ol className="column">
        {lesson.patterns.map(p => {
          const status = patternStatus(progress, p.id);
          return (
            <li key={p.id}>
              <Link className={`row ${status}`} to={`/pelajaran/${bab}/${p.id}`}>
                <Ja className={`cell${p.cell.length > 2 ? ' long' : ''}`} aria-hidden="true"><span>{p.cell}</span></Ja>
                <span className="row-text">
                  <Formula text={p.rumus} />
                  <span><Lines text={p.arti} /></span>
                  <span className="row-status">{LABEL[status]}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
      <div className="actions">
        <Link className="btn" to={`/kosakata/${bab}`}>Kosakata Bab {bab}</Link>
        <Link className="btn" to={`/catatan?materi=bab-${bab}`}>{notes ? `Catatan Bab ${bab} (${notes})` : 'Tulis catatan'}</Link>
      </div>
    </>
  );
}
