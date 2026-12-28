import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { useProgress } from '../app/ProgressProvider.jsx';
import { scrollToTop } from '../app/smoothScroll.js';
import { Ja } from '../components/Japanese.jsx';
import { KanjiPractice } from '../components/KanjiPractice.jsx';
import { Lines } from '../components/Lines.jsx';
import { PageTitle } from '../components/PageTitle.jsx';
import { StrokeCredit, StrokeOrder } from '../components/StrokeOrder.jsx';
import { kanjiById, levelById, levels, MODES, parseKanjiKey } from '../data/kanji/index.js';
import { toggleSaved } from '../domain/progress.js';
import { due } from '../domain/schedule.js';
import { NotFoundPage } from './NotFoundPage.jsx';

const REVIEW_SIZE = 10;
const keysFor = items => items.flatMap(k => MODES.map(m => `${k.id}:${m}`));
const trained = (progress, k) => MODES.every(m => progress.kanji[`${k.id}:${m}`]);
const Result = ({ result }) => result && (
  <div className="feedback ok" role="status"><h2>Latihan selesai</h2><p>{result.right} dari {result.total} benar pada percobaan pertama</p></div>
);
const Grid = ({ items, progress }) => (
  <ul className="kanji-grid">
    {items.map(k => (
      <li key={k.id}><Link to={`/kanji/huruf/${k.id}`} className={trained(progress, k) ? 'trained' : undefined}>
        <Ja>{k.id}</Ja><span>{k.arti}</span>{trained(progress, k) && <span className="sr-only">, sudah dilatih</span>}
      </Link></li>
    ))}
  </ul>
);

export function KanjiPage() {
  const { progress } = useProgress();
  const [keys, setKeys] = useState(null);
  const [result, setResult] = useState(null);
  const ready = due(progress.kanji, Date.now()).filter(parseKanjiKey);
  const saved = Object.keys(progress.saved).filter(id => kanjiById[id]).sort((a, b) => progress.saved[b] - progress.saved[a]).map(id => kanjiById[id]);
  const begin = list => { setResult(null); setKeys(list); scrollToTop(); };
  if (keys) return <KanjiPractice keys={keys} onStop={() => setKeys(null)} onDone={r => { setResult(r); setKeys(null); scrollToTop(); }} />;
  return (
    <>
      <PageTitle jp="かんじ">Kanji</PageTitle>
      <p><Lines text={'Pelajari arti, cara baca, dan urutan goresannya, lalu uji ingatanmu\nMulai dari N5 dan kerjakan satu kelompok dulu'} /></p>
      <Result result={result} />
      {ready.length > 0 && (
        <div className="actions">
          <button type="button" className="btn primary" onClick={() => begin(ready.slice(0, REVIEW_SIZE))}>Ulang {Math.min(ready.length, REVIEW_SIZE)} soal kanji</button>
          <span className="muted">{ready.length} soal sudah waktunya diulang</span>
        </div>
      )}
      {saved.length > 0 && (
        <section className="section">
          <h2>Kanji tersimpan</h2>
          <Grid items={saved} progress={progress} />
          <button type="button" className="btn fit" onClick={() => begin(keysFor(saved.slice(0, REVIEW_SIZE)))}>Latih {saved.length > REVIEW_SIZE ? `${REVIEW_SIZE} kanji terbaru` : 'kanji tersimpan'}</button>
        </section>
      )}
      {levels.map(l => (
        <section className="section" key={l.id}>
          <h2>{l.name}: {l.items.length} kanji</h2>
          <ol className="column">
            {l.groups.map(g => {
              const known = g.items.filter(k => trained(progress, k)).length;
              return (
                <li key={g.no}>
                  <Link className={`row${known === g.items.length ? ' selesai' : ''}`} to={`/kanji/${l.id}/${g.no}`}>
                    <Ja className="cell" aria-hidden="true"><span>{g.items[0].id}</span></Ja>
                    <span className="row-text"><strong>{g.name}</strong><Ja>{g.items.map(k => k.id).join(' ')}</Ja><span className="row-status">{known} dari {g.items.length} kanji pernah dilatih</span></span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
      <p className="small muted"><Lines text={'Ini daftar belajar, bukan daftar resmi JLPT, karena JLPT tidak menerbitkan daftar kanji per level\nPembagian N5 dan N4 mengikuti daftar tidak resmi susunan Jonathan Waller'} /></p>
      <p className="small muted">Cara baca dan jumlah goresan dicocokkan dengan <a href="https://www.edrdg.org/wiki/index.php/KANJIDIC_Project" target="_blank" rel="noreferrer">KANJIDIC</a> milik EDRDG, sedangkan artinya kami tulis sendiri dan belum diperiksa guru</p>
      <StrokeCredit />
    </>
  );
}

export function KanjiGroupPage() {
  const { level, no } = useParams();
  const group = levelById[level]?.groups.find(g => String(g.no) === no);
  return group ? <Group key={level + no} level={levelById[level]} group={group} /> : <NotFoundPage />;
}

function Group({ level, group }) {
  const { progress } = useProgress();
  const [active, setActive] = useState(false);
  const [result, setResult] = useState(null);
  const next = level.groups[group.no];
  if (active) return <KanjiPractice keys={keysFor(group.items)} onStop={() => setActive(false)} onDone={r => { setResult(r); setActive(false); scrollToTop(); }} />;
  return (
    <div className="narrow">
      <Link className="back" to="/kanji">‹ Semua kanji</Link>
      <h1 tabIndex="-1">{group.name}</h1>
      <p className="muted">Kanji {level.name}, kelompok {group.no} dari {level.groups.length}</p>
      <Result result={result} />
      <p>Buka tiap kanji untuk melihat cara baca, contoh kata, dan urutan goresannya</p>
      <Grid items={group.items} progress={progress} />
      <div className="actions">
        <button type="button" className="btn primary" onClick={() => { setResult(null); setActive(true); scrollToTop(); }}>Latih kelompok ini</button>
        <span className="muted">{group.items.length * MODES.length} soal arti dan cara baca</span>
      </div>
      {next && <nav className="pager" aria-label="Kelompok lain"><Link className="btn next" to={`/kanji/${level.id}/${next.no}`}>{next.name} ›</Link></nav>}
    </div>
  );
}

export function KanjiDetailPage() {
  const { id } = useParams();
  const { progress, update } = useProgress();
  const item = kanjiById[id];
  if (!item) return <NotFoundPage />;
  const all = levelById[item.level].items;
  const at = all.findIndex(k => k.id === id);
  const [prev, next] = [all[at - 1], all[at + 1]];
  const saved = !!progress.saved[id];
  return (
    <div className="narrow">
      <Link className="back" to={`/kanji/${item.level}/${item.group.no}`}>‹ {item.group.name}</Link>
      <div className="page-title"><h1 tabIndex="-1"><Ja className="kanji-title">{id}</Ja> {item.arti}</h1></div>
      <StrokeOrder key={id} char={id} />
      <dl className="details">
        <div><dt>Onyomi</dt><dd>{item.on ? <Ja>{item.on}</Ja> : 'Jarang dipakai'}<span className="small muted">Bacaan yang berasal dari bahasa Tionghoa, biasanya dipakai dalam kata gabungan</span></dd></div>
        <div><dt>Kunyomi</dt><dd>{item.kun ? <Ja>{item.kun}</Ja> : 'Jarang dipakai'}<span className="small muted">Bacaan asli Jepang, bagian dalam kurung ditulis dengan hiragana</span></dd></div>
      </dl>
      <section className="section">
        <h2>Contoh kata</h2>
        <dl className="vocab single">{item.words.map(w => <div key={w.kanji}><Ja as="dt">{w.kanji}（{w.kana}）</Ja><dd>{w.arti}</dd></div>)}</dl>
      </section>
      <button type="button" className="btn fit" aria-pressed={saved} onClick={() => update(old => toggleSaved(old, id, Date.now()))}>{saved ? '✓ Tersimpan, hapus dari simpanan' : 'Simpan kanji ini'}</button>
      <StrokeCredit />
      <nav className="pager" aria-label="Kanji lain">
        {prev && <Link className="btn" to={`/kanji/huruf/${prev.id}`}>‹ <Ja>{prev.id}</Ja></Link>}
        {next && <Link className="btn next" to={`/kanji/huruf/${next.id}`}><Ja>{next.id}</Ja> ›</Link>}
      </nav>
    </div>
  );
}
