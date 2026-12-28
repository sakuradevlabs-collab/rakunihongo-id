import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { useProgress } from '../app/ProgressProvider.jsx';
import { Choices } from '../components/Choices.jsx';
import { Stages } from '../components/Stages.jsx';
import { Vocab } from '../components/Vocab.jsx';
import { WordCard } from '../components/WordCard.jsx';
import { searchWords, TYPES } from '../data/parseVocabulary.js';
import { chapterNumbers, vocabulary, wordById, wordsIn } from '../data/vocabulary.js';
import { countAnswer } from '../domain/progress.js';
import { current, firstTryCorrect, isDone, isFirstTry, shuffle, startRound, submit } from '../domain/round.js';
import { answer, due } from '../domain/schedule.js';
import { PageTitle } from '../components/PageTitle.jsx';
import { NotFoundPage } from './NotFoundPage.jsx';
import { Lines } from '../components/Lines.jsx';

const SIZE = 20;
const MAX_FOUND = 100;
const BOOKS = [['Buku I', b => b <= 25], ['Buku II', b => b > 25]];

export function VocabularyPage() {
  const { bab = '1' } = useParams();
  // key membuat latihan dan pencarian mulai bersih saat pindah bab.
  return chapterNumbers.includes(Number(bab)) ? <Chapter key={bab} no={Number(bab)} /> : <NotFoundPage />;
}

function Chapter({ no }) {
  const navigate = useNavigate();
  const { progress, update } = useProgress();
  const [query, setQuery] = useState('');
  const [deck, setDeck] = useState('baru');
  const [side, setSide] = useState('kana');
  const [round, setRound] = useState(null);

  const words = wordsIn(no);
  const fresh = words.filter(w => !progress.cards[w.id]).map(w => w.id);
  const review = due(progress.cards, Date.now()).filter(id => wordById[id]);
  const active = deck === 'baru' && fresh.length === 0 ? 'semua' : deck;
  const start = ids => setRound(startRound(shuffle(ids)));
  const startChapter = () => start(active === 'baru' ? fresh.slice(0, SIZE) : shuffle(words.map(w => w.id)).slice(0, SIZE));

  if (round && !isDone(round)) {
    const rate = known => {
      const id = current(round);
      update(old => {
        const now = Date.now();
        const next = countAnswer(old, now);
        return isFirstTry(round) ? { ...next, cards: answer(next.cards, id, known, now) } : next;
      });
      setRound(submit(round, known));
    };
    return (
      <div className="narrow">
        <button type="button" className="back" onClick={() => setRound(null)}>‹ Berhenti berlatih</button>
        <h1 tabIndex="-1">Kartu kosakata</h1>
        <WordCard key={`${current(round)}-${current(round) in round.first}-${round.pending.length}`} word={wordById[current(round)]} side={side} left={round.pending.length} onRate={rate} />
      </div>
    );
  }

  const searching = query.trim() !== '';
  const found = searching ? searchWords(vocabulary, query) : [];
  const last = chapterNumbers.at(-1);

  return (
    <>
      <PageTitle jp="ことば">Kosakata</PageTitle>
      <p className="muted"><Lines text={'Kata tiap bab mengikuti daftar kosakata Minna no Nihongo I dan II\nArtinya ditulis sendiri dan belum diperiksa guru'} /></p>
      <p><Link to="/kamus">Buka kamus</Link> untuk melihat contoh kalimat dan menyimpan kata</p>
      {round && <p className="success" role="status">Latihan selesai, {firstTryCorrect(round)} dari {Object.keys(round.first).length} kata langsung diingat</p>}
      {review.length > 0 && (
        <div className="actions">
          <button type="button" className="btn" onClick={() => start(review.slice(0, SIZE))}>Ulang {Math.min(review.length, SIZE)} kartu</button>
          <span className="muted">{review.length} kata dari semua bab perlu diulang</span>
        </div>
      )}
      <div className="filters">
        <label>Bab
          <select value={no} onChange={e => navigate(`/kosakata/${e.target.value}`)}>
            {BOOKS.map(([label, inBook]) => (
              <optgroup key={label} label={label}>{chapterNumbers.filter(inBook).map(b => <option key={b} value={b}>Bab {b}</option>)}</optgroup>
            ))}
          </select>
        </label>
        <label>Cari di semua bab
          <input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Misalnya たべます atau makan" />
        </label>
      </div>
      {searching ? (
        <section className="section">
          <p role="status">{found.length === 0 ? <Lines text={'Tidak ada kata yang cocok\nTulis kata Jepang dengan kana, atau artinya dalam bahasa Indonesia'} />
            : found.length > MAX_FOUND ? `${found.length} kata cocok, yang tampil ${MAX_FOUND} pertama` : `${found.length} kata cocok`}</p>
          <Vocab words={found.slice(0, MAX_FOUND)} showChapter />
        </section>
      ) : (
        <>
          <form className="section" onSubmit={e => { e.preventDefault(); startChapter(); }}>
            <h2>Bab {no}, {words.length} kata</h2>
            <Choices legend="Pilih kartu" name="deck" value={active} onChange={setDeck}
              options={[...(fresh.length ? [['baru', `Belum dilatih (${fresh.length})`]] : []), ['semua', `Semua kata (${words.length})`]]} />
            <Choices legend="Yang ditampilkan dulu" name="side" value={side} onChange={setSide} options={[['kana', 'Kata Jepang'], ['arti', 'Arti Indonesia']]} />
            <button className="btn primary fit">Mulai {Math.min(active === 'baru' ? fresh.length : words.length, SIZE)} kartu</button>
          </form>
          {Object.values(TYPES).map(jenis => {
            const list = words.filter(w => w.jenis === jenis);
            return list.length > 0 && <section key={jenis} className="section"><h3>{jenis}</h3><Vocab words={list} /></section>;
          })}
          <nav className="pager" aria-label="Pindah bab">
            {no > 1 && <Link className="btn" to={`/kosakata/${no - 1}`}>‹ Bab {no - 1}</Link>}
            {no < last && <Link className="btn next" to={`/kosakata/${no + 1}`}>Bab {no + 1} ›</Link>}
          </nav>
          <section className="section">
            <h2>Tahap ingatan</h2>
            <Stages queue={progress.cards} label="Jumlah kata per tahap ingatan" />
            <p className="small muted"><Lines text={'Kata yang kamu ingat naik satu tahap dan muncul lagi setelah jeda yang tertulis\nKata yang lupa turun satu tahap'} /></p>
          </section>
        </>
      )}
    </>
  );
}
