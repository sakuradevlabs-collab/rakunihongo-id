import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { Formula, Ja } from '../components/Japanese.jsx';
import { PatternDetails } from '../components/PatternDetails.jsx';
import { lessonPatternById } from '../data/lessons/index.js';
import { patternChapters } from '../data/patterns/index.js';
import { searchPatterns } from '../data/patterns/parse.js';
import { SaveButton } from '../components/SaveButton.jsx';
import { PageTitle } from '../components/PageTitle.jsx';
import { NotFoundPage } from './NotFoundPage.jsx';
import { Lines } from '../components/Lines.jsx';

export function PatternsPage() {
  const { bab = '1' } = useParams();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const chapter = patternChapters.find(c => String(c.no) === bab);
  if (!chapter) return <NotFoundPage />;

  const searching = query.trim() !== '';
  const list = searching ? searchPatterns(patternChapters, query) : chapter.patterns;
  const last = patternChapters.length;

  return (
    <div className="narrow">
      <PageTitle jp="ぶんけい">Pola Kalimat</PageTitle>
      <p className="muted"><Lines text={`Urutannya mengikuti Minna no Nihongo Bab 1 sampai ${last}\nPenjelasan dan contohnya dibuat sendiri dan belum diperiksa guru`} /></p>
      <details>
        <summary>Cara membaca rumus</summary>
        <ul className="legend">
          <li><Formula text="KB" /> kata benda, <Formula text="KB1" /> dan <Formula text="KB2" /> berarti dua kata benda yang berbeda</li>
          <li><Formula text="KS-i" /> kata sifat berakhiran <Ja>い</Ja>, <Formula text="KS-na" /> memakai <Ja>な</Ja> di depan kata benda</li>
          <li><Formula text="KK" /> kata kerja, <Formula text="KK-て" />, <Formula text="KK-た" />, dan <Formula text="KK-ない" /> adalah bentuk <Ja>て</Ja>, <Ja>た</Ja>, dan <Ja>ない</Ja></li>
          <li><Formula text="KK(ます)" /> bagian sebelum <Ja>ます</Ja>, misalnya <Ja>のみ</Ja> dari <Ja>のみます</Ja></li>
          <li>Tanda <Ja>～</Ja> pada <Formula text="KS-i" /><Ja>～くない</Ja> berarti <Ja>い</Ja> di akhir dibuang dulu</li>
        </ul>
      </details>
      <div className="filters">
        <label>Bab
          <select value={bab} onChange={e => { setQuery(''); navigate(`/pola/${e.target.value}`); }}>
            {patternChapters.map(c => <option key={c.no} value={c.no}>{c.no}. {c.theme}</option>)}
          </select>
        </label>
        <label>Cari di semua bab
          <input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Misalnya たい atau boleh" />
        </label>
      </div>
      {searching ? <p role="status">{list.length ? `${list.length} pola cocok` : <Lines text={'Tidak ada pola yang cocok\nCoba kata lain, misalnya たい atau boleh'} />}</p>
        : <div><h2>Bab {chapter.no}: {chapter.theme}</h2><Ja as="p" className="muted">{chapter.title}</Ja></div>}
      {list.map(p => (
        <article key={p.id} className="pattern">
          {searching && <p className="small muted">Bab {p.no}</p>}
          <PatternDetails pattern={p} explain={[p.jelas]} examples={p.contoh} />
          <div className="actions">
            {lessonPatternById[p.id] && <Link className="btn" to={`/pelajaran/${p.no}/${p.id}`}>Latih pola ini</Link>}
            <SaveButton id={`p:${p.id}`} what="pola" />
          </div>
        </article>
      ))}
      {!searching && (
        <nav className="pager" aria-label="Pindah bab">
          {chapter.no > 1 && <Link className="btn" to={`/pola/${chapter.no - 1}`}>‹ Bab {chapter.no - 1}</Link>}
          {chapter.no < last && <Link className="btn next" to={`/pola/${chapter.no + 1}`}>Bab {chapter.no + 1} ›</Link>}
        </nav>
      )}
    </div>
  );
}
