import { Link } from 'react-router';
import { useProgress } from '../app/ProgressProvider.jsx';
import { Ja } from '../components/Japanese.jsx';
import { lessons } from '../data/lessons/index.js';
import { patternStatus } from '../domain/progress.js';

export function LessonListPage() {
  const { progress } = useProgress();
  return (
    <>
      <h1 tabIndex="-1">Pelajaran</h1>
      <p className="muted">Setiap pola berisi penjelasan, 5 contoh, 5 soal pemahaman, dan 5 latihan susun kalimat.</p>
      <ol className="column">
        {lessons.map(l => {
          const done = l.patterns.filter(p => patternStatus(progress, p.id) === 'selesai').length;
          return (
            <li key={l.number}>
              <Link className={`row${done === l.patterns.length ? ' selesai' : ''}`} to={`/pelajaran/${l.number}`}>
                <span className="cell" aria-hidden="true"><span>{l.number}</span></span>
                <span className="row-text">
                  <strong>Bab {l.number}: {l.subtitle}</strong>
                  <Ja>{l.title}</Ja>
                  <span className="row-status">{done} dari {l.patterns.length} pola selesai</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
      <p>Bab berikutnya ditambahkan setelah Bab 1 diperiksa guru dan dicoba pemula. Penjelasan pola Bab 1 sampai 25 sudah bisa dibaca di <Link to="/pola">Pola Kalimat</Link>.</p>
    </>
  );
}
