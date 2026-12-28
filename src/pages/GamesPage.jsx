import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router';
import { useProgress } from '../app/ProgressProvider.jsx';
import { scrollToTop } from '../app/smoothScroll.js';
import { Choices } from '../components/Choices.jsx';
import { Exercise } from '../components/Exercise.jsx';
import { Ja } from '../components/Japanese.jsx';
import { KanjiQuestion } from '../components/KanjiPractice.jsx';
import { Lines } from '../components/Lines.jsx';
import { PageTitle } from '../components/PageTitle.jsx';
import { scripts } from '../data/kana.js';
import { kanjiById, levelById } from '../data/kanji/index.js';
import { exerciseById, lessons } from '../data/lessons/index.js';
import { pickDistinct } from '../data/similar.js';
import { quizWordsIn, wordQuestion } from '../data/wordQuiz.js';
import { countAnswer, recordGame } from '../domain/progress.js';
import { current, firstTryCorrect, isDone, isFirstTry, shuffle, startRound, submit } from '../domain/round.js';
import { answer } from '../domain/schedule.js';
import { NotFoundPage } from './NotFoundPage.jsx';

const RANGES = Array.from({ length: 10 }, (_, i) => [i * 5 + 1, i * 5 + 5]);
const rangeOptions = RANGES.map(([a, b], i) => [String(i), `Bab ${a}–${b}`]);
const levelOptions = [['n5', 'N5'], ['n4', 'N4']];
const kanaRows = [['dasar', 'Huruf dasar'], ['tanda', 'Huruf bertanda']];

// Setiap permainan: aturan, pilihan awal, cara menghitung nilai, dan komponen yang memainkannya.
const GAMES = {
  pasangkan: { title: 'Pasangkan kata', jp: 'ことば', cell: '対', text: 'Cocokkan 6 kata dengan artinya', legend: 'Kata dari', options: rangeOptions, unit: 'salah', lower: true, Play: MatchGame,
    rules: 'Pilih satu kata Jepang, lalu pilih artinya\nPasangan yang benar ditandai dan tidak bisa dipilih lagi\nMakin sedikit salah, makin baik hasilnya' },
  kartu: { title: 'Kartu memori kana', jp: 'カード', cell: 'カ', text: 'Temukan pasangan hiragana dan katakana', legend: 'Huruf', options: kanaRows, unit: 'giliran', lower: true, Play: MemoryGame,
    rules: 'Ada 8 pasang kartu tertutup\nBuka dua kartu setiap giliran dan cari hiragana dan katakana yang bunyinya sama\nMakin sedikit giliran, makin baik hasilnya' },
  kilat: { title: 'Kuis cepat', jp: 'クイズ', cell: '速', text: 'Jawab arti kata sebanyak mungkin dalam 60 detik', legend: 'Kata dari', options: rangeOptions, unit: 'benar', Play: SpeedGame,
    rules: 'Pilih arti yang tepat sebelum 60 detik habis\nJawaban benar langsung lanjut ke kata berikutnya\nSaat jawabanmu salah, waktu berhenti supaya kamu bisa membaca pembahasannya' },
  kanji: { title: 'Tantangan kanji', jp: 'かんじ', cell: '漢', text: 'Jawab arti dan cara baca kanji sampai salah tiga kali', legend: 'Level', options: levelOptions, unit: 'benar', Play: KanjiGame,
    rules: 'Jawab arti dan cara baca kanji secara bergantian\nPermainan selesai setelah tiga jawaban salah\nTidak ada batas waktu' },
  susun: { title: 'Susun kalimat', jp: 'ぶん', cell: '文', text: 'Susun 10 kalimat dari potongan kata', legend: 'Kalimat dari', options: rangeOptions, unit: 'benar pada percobaan pertama', Play: SentenceGame,
    rules: 'Tekan potongan kata sampai membentuk kalimat yang sesuai dengan artinya\nKalimat yang salah muncul lagi di akhir\nNilaimu adalah jumlah kalimat yang benar pada percobaan pertama' },
};
const bestOf = (progress, id) => Object.entries(progress.games).filter(([k]) => k.startsWith(`${id}:`));

export function GamesPage() {
  const { progress } = useProgress();
  return (
    <>
      <PageTitle jp="あそぶ">Permainan</PageTitle>
      <p>Ulangi kana, kata, kanji, dan kalimat dengan cara yang lebih santai</p>
      <ol className="column">
        {Object.entries(GAMES).map(([id, g]) => {
          const plays = bestOf(progress, id).reduce((n, [, x]) => n + x.plays, 0);
          return (
            <li key={id}><Link className="row" to={`/permainan/${id}`}>
              <Ja className="cell" aria-hidden="true"><span>{g.cell}</span></Ja>
              <span className="row-text"><strong>{g.title}</strong><span>{g.text}</span><span className="row-status">{plays ? `Sudah dimainkan ${plays} kali` : 'Belum pernah dimainkan'}</span></span>
            </Link></li>
          );
        })}
      </ol>
    </>
  );
}

export function GamePage() {
  const { game } = useParams();
  return Object.hasOwn(GAMES, game) ? <Game key={game} id={game} {...GAMES[game]} /> : <NotFoundPage />;
}

function Game({ id, title, jp, rules, legend, options, unit, lower, Play }) {
  const { progress, update } = useProgress();
  const [variant, setVariant] = useState(options[0][0]);
  const [playing, setPlaying] = useState(0);
  const [result, setResult] = useState(null);
  const key = `${id}:${variant}`;
  const best = progress.games[key];
  const label = options.find(o => o[0] === variant)[1];
  const start = () => { setResult(null); setPlaying(playing + 1); scrollToTop(); };
  const finish = (score, review) => {
    const record = !best || (lower ? score < best.best : score > best.best);
    update(old => recordGame(old, key, score, lower));
    setResult({ score, review, record: !!best && record });
    setPlaying(0);
    scrollToTop();
  };
  // Setiap jawaban ikut dihitung di Hasil Belajar.
  const count = () => update(old => countAnswer(old, Date.now()));

  if (playing) return (
    <div className="narrow">
      <button type="button" className="back" onClick={() => setPlaying(0)}>‹ Berhenti bermain</button>
      <h1 tabIndex="-1">{title}</h1>
      <Play key={playing} variant={variant} onCount={count} onFinish={finish} />
    </div>
  );
  return (
    <div className="narrow">
      <Link className="back" to="/permainan">‹ Semua permainan</Link>
      <PageTitle jp={jp}>{title}</PageTitle>
      {result && (
        <div className="feedback ok" role="status">
          <h2>Selesai, {result.score} {unit}</h2>
          {result.record && <p>Ini hasil terbaikmu untuk {label}</p>}
        </div>
      )}
      {result?.review.length > 0 && (
        <section className="section">
          <h2>Yang perlu diingat lagi</h2>
          <dl className="vocab single">{result.review.map(([jp, arti]) => <div key={jp}><Ja as="dt">{jp}</Ja><dd>{arti}</dd></div>)}</dl>
        </section>
      )}
      <section className="section"><h2>Cara bermain</h2><p><Lines text={rules} /></p></section>
      <Choices legend={legend} name="varian" value={variant} onChange={v => { setVariant(v); setResult(null); }} options={options} />
      {best && <p className="muted">Hasil terbaik untuk {label}: {best.best} {unit}</p>}
      <button type="button" className="btn primary fit" onClick={start}>{result ? 'Main lagi' : 'Mulai bermain'}</button>
    </div>
  );
}

function MatchGame({ variant, onCount, onFinish }) {
  const [words] = useState(() => { const pool = shuffle(quizWordsIn(...RANGES[variant])); return pickDistinct(pool[0], pool.slice(1), 5, { text: w => w.arti, face: w => w.kana }); });
  const [sides] = useState(() => ({ kana: shuffle(words), arti: shuffle(words) }));
  const [pick, setPick] = useState({});
  const [found, setFound] = useState([]);
  const [missed, setMissed] = useState([]);
  const [note, setNote] = useState(null);
  const finished = found.length === words.length;

  const choose = (side, word) => {
    const now = { ...pick, [side]: word };
    if (!now.kana || !now.arti) { setPick(now); setNote(null); return; }
    onCount();
    setPick({});
    if (now.kana === now.arti) { setFound([...found, word]); setNote({ ok: true, text: `${word.kana} berarti ${word.arti}` }); }
    else { setMissed([...missed, now.kana]); setNote({ ok: false, text: `${now.kana.kana} bukan “${now.arti.arti}”, coba cari arti yang lain` }); }
  };
  const column = side => (
    <ul className="match-col">
      {sides[side].map(w => {
        const done = found.includes(w);
        return <li key={w.id}><button type="button" lang={side === 'kana' ? 'ja' : undefined} className={`btn${done ? ' found' : ''}`} aria-disabled={done} aria-pressed={pick[side] === w}
          onClick={() => !done && choose(side, w)}>{w[side]}{done && <span className="tag"> ✓</span>}</button></li>;
      })}
    </ul>
  );
  return (
    <section className="section">
      <p className="small muted">{found.length} dari {words.length} pasang ditemukan, {missed.length} salah</p>
      <h2>Pilih kata dan artinya</h2>
      <div className="match">{column('kana')}{column('arti')}</div>
      <p role="status" className={note ? `feedback ${note.ok ? 'ok' : 'no'}` : 'sr-only'}>{note?.text}</p>
      {finished && <button type="button" autoFocus className="btn primary fit" onClick={() => onFinish(missed.length, [...new Set(missed)].map(w => [w.kana, w.arti]))}>Lihat hasil</button>}
    </section>
  );
}

const basic = ['a', 'ka', 'sa', 'ta', 'na', 'ha', 'ma', 'ya', 'ra', 'wa'];
function MemoryGame({ variant, onCount, onFinish }) {
  const [cards] = useState(() => {
    // を, ぢ, dan づ dilewati karena bunyinya sama dengan huruf lain.
    const pool = scripts.katakana.groups.filter(g => variant === 'dasar' ? basic.includes(g.id) : ['ga', 'za', 'da', 'ba', 'pa'].includes(g.id)).flatMap(g => g.items).filter(i => !['を', 'ぢ', 'づ'].includes(i.hiragana));
    return shuffle(shuffle(pool).slice(0, 8).flatMap(i => [{ face: i.hiragana, pair: i.hiragana }, { face: i.id, pair: i.hiragana }]));
  });
  const [open, setOpen] = useState([]);
  const [found, setFound] = useState([]);
  const [turns, setTurns] = useState(0);
  const flip = i => {
    if (open.includes(i)) return;
    if (open.length !== 1) return setOpen([i]);
    onCount();
    setTurns(turns + 1);
    setOpen([open[0], i]);
    if (cards[open[0]].pair === cards[i].pair) setFound([...found, cards[i].pair]);
  };
  const [a, b] = open.map(i => cards[i]);
  const message = !b ? '' : a.pair === b.pair ? `${a.face} dan ${b.face} bunyinya sama` : `${a.face} dan ${b.face} bunyinya berbeda, pilih kartu lain untuk lanjut`;
  return (
    <section className="section">
      <p className="small muted">{found.length} dari 8 pasang ditemukan, giliran ke-{turns + (open.length === 1 || !turns ? 1 : 0)}</p>
      <ul className="memory">
        {cards.map((c, i) => {
          const done = found.includes(c.pair);
          const up = done || open.includes(i);
          return <li key={i}><button type="button" lang={up ? 'ja' : undefined} className={`${up ? 'up' : ''}${done ? ' found' : ''}`} aria-disabled={done} aria-label={up ? c.face : `Kartu ${i + 1}, tertutup`} onClick={() => !done && flip(i)}>{up ? c.face : ''}</button></li>;
        })}
      </ul>
      <p role="status" className="memory-note">{message}</p>
      {found.length === 8 && <button type="button" autoFocus className="btn primary fit" onClick={() => onFinish(turns, [])}>Lihat hasil</button>}
    </section>
  );
}

const SECONDS = 60;
function SpeedGame({ variant, onCount, onFinish }) {
  const [pool] = useState(() => shuffle(quizWordsIn(...RANGES[variant])));
  const [turn, setTurn] = useState(0);
  const [question, setQuestion] = useState(() => make(pool, 0));
  const [left, setLeft] = useState(SECONDS);
  const [score, setScore] = useState(0);
  const [wrong, setWrong] = useState(null);
  const [missed, setMissed] = useState([]);
  const go = useRef(null);
  const first = useRef(null);
  const running = wrong === null && left > 0;
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setLeft(n => n - 1), 1000);
    return () => clearInterval(timer);
  }, [running]);
  useEffect(() => { if (left <= 0 && wrong === null) onFinish(score, missed); }, [left, wrong]);
  useEffect(() => { if (wrong !== null) go.current.focus(); else first.current?.focus(); }, [wrong, turn]);
  const next = () => { setWrong(null); setTurn(turn + 1); setQuestion(make(pool, turn + 1)); };
  const choose = option => {
    onCount();
    if (option === question.options[0]) { setScore(score + 1); return next(); }
    setMissed([...missed, [question.word.kana, question.word.arti]]);
    setWrong(option);
  };
  return (
    <section className="section">
      <p className="small muted"><span role="timer">Sisa {Math.max(0, left)} detik</span>, {score} benar</p>
      <div className="time-bar" aria-hidden="true"><span style={{ transform: `scaleX(${Math.max(0, left) / SECONDS})` }} /></div>
      <h2>Apa arti kata ini?</h2>
      <Ja as="p" className="sentence center">{question.word.kana}</Ja>
      <div className="options">
        {question.shown.map((o, i) => (
          <button key={`${turn}${o}`} ref={i === 0 ? first : undefined} type="button" disabled={wrong !== null} className={`btn option${wrong !== null && o === question.options[0] ? ' right' : o === wrong ? ' wrong' : ''}`} onClick={() => choose(o)}>
            <span>{o}</span>{wrong !== null && o === question.options[0] && <span className="tag">✓ Benar</span>}{o === wrong && <span className="tag">✕ Pilihanmu</span>}
          </button>
        ))}
      </div>
      {wrong !== null && (
        <div className="feedback no" role="status"><h2>✕ Belum tepat</h2><p>{question.word.kana} berarti {question.word.arti}</p>
          <button ref={go} type="button" className="btn primary fit" onClick={next}>Lanjutkan waktu</button></div>
      )}
    </section>
  );
}
const make = (pool, i) => { const q = wordQuestion(pool[i % pool.length], pool, 'arti'); return { ...q, shown: shuffle(q.options) }; };

const LIVES = 3;
function KanjiGame({ variant, onCount, onFinish }) {
  const { update } = useProgress();
  const [deck] = useState(() => shuffle(levelById[variant].items).map((k, i) => ({ id: k.id, mode: i % 2 ? 'baca' : 'arti' })));
  const [turn, setTurn] = useState(0);
  const [score, setScore] = useState(0);
  const [missed, setMissed] = useState([]);
  const item = deck[turn];
  const over = missed.length === LIVES || turn === deck.length - 1;
  return <KanjiQuestion key={turn} item={item} status={`${score} benar, kesempatan salah tersisa ${LIVES - missed.length}`} nextLabel={over ? 'Lihat hasil' : 'Lanjut'}
    onAnswer={correct => {
      onCount();
      update(old => ({ ...old, kanji: answer(old.kanji, `${item.id}:${item.mode}`, correct, Date.now()) }));
      if (correct) setScore(score + 1); else setMissed([...missed, item.id]);
    }}
    onNext={() => over ? onFinish(score, missed.map(id => { const w = kanjiById[id].words[0]; return [`${w.kanji}（${w.kana}）`, `${w.arti}`]; })) : setTurn(turn + 1)} />;
}

function SentenceGame({ variant, onFinish }) {
  const { update } = useProgress();
  const [round, setRound] = useState(() => {
    const [from, to] = RANGES[variant];
    return startRound(shuffle(lessons.filter(l => l.number >= from && l.number <= to).flatMap(l => l.patterns.flatMap(p => p.arrange.map(a => a.id)))).slice(0, 10));
  });
  const [turn, setTurn] = useState(0);
  const id = current(round);
  return <Exercise key={turn} entry={exerciseById[id]} left={round.pending.length} retry={!isFirstTry(round)}
    onAnswer={correct => update(old => {
      const now = Date.now();
      const next = countAnswer(old, now);
      return isFirstTry(round) ? { ...next, exercises: answer(next.exercises, id, correct, now) } : next;
    })}
    onNext={correct => {
      const after = submit(round, correct);
      if (isDone(after)) return onFinish(firstTryCorrect(after), Object.entries(after.first).filter(([, ok]) => !ok).map(([x]) => [exerciseById[x].item.answer, exerciseById[x].item.meaning]));
      setRound(after); setTurn(turn + 1);
    }} />;
}
