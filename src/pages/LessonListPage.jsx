import { Link } from 'react-router';
import { useProgress } from '../app/ProgressProvider.jsx';
import { Ja } from '../components/Japanese.jsx';
import { conversations } from '../data/conversations/index.js';
import { scripts } from '../data/kana.js';
import { lessons } from '../data/lessons/index.js';
import { PageTitle } from '../components/PageTitle.jsx';
import { patternStatus } from '../domain/progress.js';

export function LessonListPage() {
  const { progress } = useProgress();
  return (
    <>
      <PageTitle jp="まなぶ">Pelajaran</PageTitle>
      <h2>Membaca kana</h2>
      <p className="muted">Mulai dari sini kalau kamu belum bisa membaca huruf Jepang</p>
      <ol className="column">
        {Object.values(scripts).map(s => {
          const items = s.groups.flatMap(g => g.items);
          const known = items.filter(i => progress.kana[i.id]).length;
          return (
            <Item key={s.id} to={`/pelajaran/kana/${s.id}`} cell={s.groups[0].name} title={s.name} done={known === items.length}
              text={s.id === 'hiragana' ? 'Huruf untuk kata-kata Jepang' : 'Huruf untuk kata serapan dan nama asing'} status={`${known} dari ${items.length} bunyi pernah dilatih`} />
          );
        })}
      </ol>
      <h2>Minna no Nihongo</h2>
      <p className="muted">Setiap pola berisi penjelasan, 5 contoh, 5 soal pemahaman, dan 5 latihan susun kalimat</p>
      <ol className="column">
        {lessons.map(l => {
          const done = l.patterns.filter(p => patternStatus(progress, p.id) === 'selesai').length;
          return (
            <Item key={l.number} to={`/pelajaran/${l.number}`} cell={l.number} title={`Bab ${l.number}: ${l.subtitle}`} text={<Ja>{l.title}</Ja>}
              done={done === l.patterns.length} status={`${done} dari ${l.patterns.length} pola selesai`} />
          );
        })}
      </ol>
      <h2>Percakapan</h2>
      <ol className="column">
        {conversations.map(c => {
          const status = patternStatus(progress, c.id);
          return <Item key={c.id} to={`/pelajaran/percakapan/${c.slug}`} cell={c.jpTitle[0]} title={c.title} text={<Ja>{c.jpTitle}</Ja>}
            done={status === 'selesai'} status={{ baru: 'Belum mulai', sedang: 'Sedang dipelajari', selesai: 'Selesai' }[status]} />;
        })}
      </ol>
      <p><span className="one-line">Bab berikutnya ditambahkan setelah Bab 1 diperiksa guru dan dicoba pemula</span><span className="one-line">Penjelasan pola Bab 1 sampai 25 sudah bisa dibaca di <Link to="/pola">Pola Kalimat</Link></span></p>
    </>
  );
}

const Item = ({ to, cell, title, text, status, done }) => (
  <li>
    <Link className={`row${done ? ' selesai' : ''}`} to={to}>
      <Ja className="cell" aria-hidden="true"><span>{cell}</span></Ja>
      <span className="row-text"><strong>{title}</strong><span>{text}</span><span className="row-status">{status}</span></span>
    </Link>
  </li>
);
