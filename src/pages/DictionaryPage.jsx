import { useDeferredValue, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router';
import { Ja } from '../components/Japanese.jsx';
import { Lines } from '../components/Lines.jsx';
import { PageTitle } from '../components/PageTitle.jsx';
import { SaveButton } from '../components/SaveButton.jsx';
import { useJapaneseVoice } from '../components/useJapaneseVoice.js';
import { dictionary, entryById, examplesFor, kanjiIn, searchDictionary } from '../data/dictionary.js';
import { lessonPatternById } from '../data/lessons/index.js';
import { TYPES } from '../data/parseVocabulary.js';
import { NotFoundPage } from './NotFoundPage.jsx';

const MAX = 50;

export function DictionaryPage() {
  // Pencarian disimpan di alamat, supaya masih ada saat kembali dari halaman kata.
  const [params, setParams] = useSearchParams();
  const [level, jenis] = ['level', 'jenis'].map(k => params.get(k) ?? '');
  // Kotak tulis punya keadaan sendiri. Alamat diperbarui menyusul, jadi huruf tidak hilang saat mengetik cepat atau memakai papan ketik Jepang.
  const [q, setQ] = useState(() => params.get('q') ?? '');
  const set = (key, value) => setParams(old => { const next = new URLSearchParams(old); if (value) next.set(key, value); else next.delete(key); return next; }, { replace: true });
  const slow = useDeferredValue(q);
  const found = useMemo(() => searchDictionary(slow, { level, jenis: TYPES[jenis] }), [slow, level, jenis]);
  const searching = q.trim() !== '';
  return (
    <>
      <PageTitle jp="じしょ">Kamus</PageTitle>
      <p>Cari dari bahasa Jepang atau bahasa Indonesia di antara {dictionary.length.toLocaleString('id-ID')} kata dari Bab 1–50</p>
      <div className="filters">
        <label className="wide">Kata yang dicari
          <input type="search" value={q} onChange={e => { setQ(e.target.value); set('q', e.target.value); }} placeholder="Misalnya たべる, 食べる, atau makan" />
        </label>
        <label>Tingkat
          <select value={level} onChange={e => set('level', e.target.value)}>
            <option value="">Semua tingkat</option><option value="n5">N5, Bab 1–25</option><option value="n4">N4, Bab 26–50</option>
          </select>
        </label>
        <label>Jenis kata
          <select value={jenis} onChange={e => set('jenis', e.target.value)}>
            <option value="">Semua jenis</option>{Object.entries(TYPES).map(([k, t]) => <option key={k} value={k}>{t}</option>)}
          </select>
        </label>
      </div>
      {!searching ? <p className="muted"><Lines text={'Tulis kata Jepang dengan kana atau kanji, atau tulis artinya\nKata kerja bisa dicari dalam bentuk ます maupun bentuk kamus'} /></p> : (
        <section className="section">
          <p role="status">{found.length === 0 ? <Lines text={'Tidak ada kata yang cocok\nCoba bagian katanya saja, atau hapus pilihan tingkat dan jenis kata'} />
            : found.length > MAX ? `${found.length} kata cocok, yang tampil ${MAX} teratas` : `${found.length} kata cocok`}</p>
          {found.length > 0 && <WordList words={found.slice(0, MAX)} />}
        </section>
      )}
      <p className="small muted">Pembagian tingkat mengikuti bab, bukan daftar resmi JLPT</p>
    </>
  );
}

export const WordList = ({ words }) => (
  <ul className="column words">
    {words.map(w => <li key={w.id}><Link to={`/kamus/${encodeURIComponent(w.id)}`}><Ja className="word">{w.kana}{w.kanji && <span className="muted">（{w.kanji}）</span>}</Ja><span>{w.arti}</span></Link></li>)}
  </ul>
);

export function WordPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { key } = useLocation();
  const speak = useJapaneseVoice();
  const w = entryById[id];
  if (!w) return <NotFoundPage />;
  const examples = examplesFor(w);
  const kanji = kanjiIn(w);
  return (
    <div className="narrow">
      <button type="button" className="back" onClick={() => key === 'default' ? navigate('/kamus') : navigate(-1)}>‹ Kembali</button>
      <h1 tabIndex="-1"><Ja className="word-title">{w.kana}</Ja></h1>
      <p className="lead">{w.arti}</p>
      <div className="actions">
        <SaveButton id={`w:${w.id}`} what="kata" />
        {speak && <button type="button" className="btn" onClick={() => speak(w.kana)}>Dengarkan</button>}
      </div>
      <dl className="details">
        {w.kanji && <div><dt>Penulisan kanji</dt><dd><Ja>{w.kanji}</Ja>{kanji.length > 0 && <span className="actions">{kanji.map(k => <Link key={k} to={`/kanji/huruf/${k}`}>Buka kanji <Ja>{k}</Ja></Link>)}</span>}</dd></div>}
        {w.plain && <div><dt>Bentuk kamus</dt><dd><Ja>{w.plain}</Ja></dd></div>}
        <div><dt>Jenis kata</dt><dd>{w.jenis}</dd></div>
        <div><dt>Dipelajari di</dt><dd className="inline-links">{w.babs.map(b => <Link key={b} to={`/kosakata/${b}`}>Kosakata Bab {b}</Link>)}</dd></div>
      </dl>
      {examples.length > 0 && (
        <section className="section">
          <h2>Contoh kalimat</h2>
          <ul className="examples">
            {examples.map(e => <li key={e.jp}><Ja>{e.jp}</Ja><span className="muted"><Lines text={e.arti} /></span>
              {lessonPatternById[e.pattern] && <Link className="small" to={`/pelajaran/${e.bab}/${e.pattern}`}>Buka pola ini di Bab {e.bab}</Link>}</li>)}
          </ul>
        </section>
      )}
    </div>
  );
}
