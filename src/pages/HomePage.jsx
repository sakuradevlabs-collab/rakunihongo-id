import { Link } from 'react-router';
import { useProgress } from '../app/ProgressProvider.jsx';
import { KanaCells } from '../components/Japanese.jsx';
import { lessonPatternById, lessonPatternIds, lessons } from '../data/lessons/index.js';
import { patternChapters } from '../data/patterns/index.js';
import { vocabulary } from '../data/vocabulary.js';
import { nextPattern, patternStatus } from '../domain/progress.js';
import { due } from '../domain/schedule.js';

export function HomePage() {
  const { progress } = useProgress();
  const next = nextPattern(progress, lessonPatternIds);
  const { pattern, lesson } = next ? lessonPatternById[next] : { lesson: lessons.at(-1) };
  const started = lessonPatternIds.some(id => patternStatus(progress, id) !== 'baru');
  const dueCount = due(progress.exercises, Date.now()).length;
  const known = Object.keys(progress.cards).length;

  return (
    <>
      <section className="hero">
        <h1 tabIndex="-1" className="hero-title">
          <KanaCells as="span" text={lesson.title} />
        </h1>
        <p className="lead">
          {!next ? 'Semua pelajaran yang tersedia sudah selesai. Jaga ingatanmu lewat ulangan dan kartu hafalan.'
            : started ? `Kamu sedang di Bab ${lesson.number}, ${lesson.subtitle.toLowerCase()}.`
            : 'Artinya “salam kenal”. Belajar bahasa Jepang dari nol, dijelaskan dalam bahasa Indonesia.'}
        </p>
        <div className="actions">
          {next ? <Link className="btn primary" to={`/pelajaran/${lesson.number}/${next}`}>{started ? 'Lanjutkan belajar' : 'Mulai Bab 1'}</Link>
            : <Link className="btn primary" to="/ulangan">Buka ulangan</Link>}
          {started && pattern && <span className="muted">Berikutnya: {pattern.arti}</span>}
        </div>
      </section>
      <ul className="tasks">
        <li><Link to="/ulangan"><strong>Ulangan</strong><span>{dueCount ? `${dueCount} soal menunggu diulang` : 'Belum ada soal yang perlu diulang'}</span></Link></li>
        <li><Link to="/kartu"><strong>Kartu Hafalan</strong><span>{known} dari {vocabulary.length} kata pernah dilatih</span></Link></li>
        <li><Link to="/pola"><strong>Pola Kalimat</strong><span>{patternChapters.length} bab untuk dibaca dan dicari</span></Link></li>
      </ul>
      <p className="note">Materi buatan sendiri dan belum diperiksa guru bahasa Jepang.</p>
    </>
  );
}
