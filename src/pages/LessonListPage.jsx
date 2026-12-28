import { Link } from 'react-router';
import { useProgress } from '../app/ProgressProvider.jsx';
import { Ja } from '../components/Japanese.jsx';
import { conversations } from '../data/conversations/index.js';
import { scripts } from '../data/kana.js';
import { levels, MODES } from '../data/kanji/index.js';
import { lessons } from '../data/lessons/index.js';
import { Lines } from '../components/Lines.jsx';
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
      <h2>Kanji</h2>
      <p className="muted">Mulai setelah hiragana dan katakana terasa lancar</p>
      <ol className="column">
        {levels.map(l => {
          const known = l.items.filter(k => MODES.every(m => progress.kanji[`${k.id}:${m}`])).length;
          return <Item key={l.id} to="/kanji" cell={l.items[0].id} title={`Kanji ${l.name}`} text={`${l.items.length} kanji dalam ${l.groups.length} kelompok`} done={known === l.items.length} status={`${known} dari ${l.items.length} kanji pernah dilatih`} />;
        })}
      </ol>
      <h2 id="percakapan">Percakapan</h2>
      <p className="muted">Baca dialognya, jawab soal, lalu berlatih menjadi salah satu tokohnya</p>
      <ol className="column">
        {conversations.map(c => {
          const status = patternStatus(progress, c.id);
          return <Item key={c.id} to={`/pelajaran/percakapan/${c.slug}`} cell={c.jpTitle[0]} title={c.title} text={`Cocok setelah Bab ${c.after}`}
            done={status === 'selesai'} status={{ baru: 'Belum mulai', sedang: 'Sedang dipelajari', selesai: 'Selesai' }[status]} />;
        })}
      </ol>
      <p className="muted"><Lines text={'Materi ditulis sendiri dan belum diperiksa guru bahasa Jepang\nUntuk membaca pola tanpa latihan, buka Pola Kalimat'} /></p>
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
