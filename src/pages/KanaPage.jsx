import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router';
import { scrollToTop } from '../app/smoothScroll.js';
import { useProgress } from '../app/ProgressProvider.jsx';
import { Ja, KanaCells } from '../components/Japanese.jsx';
import { Vocab } from '../components/Vocab.jsx';
import { useJapaneseVoice } from '../components/useJapaneseVoice.js';
import { kanaById, kanaQuestion, scripts, speakable } from '../data/kana.js';
import { kanaWord } from '../data/kanaWords.js';
import { countAnswer } from '../domain/progress.js';
import { current, firstTryCorrect, isDone, isFirstTry, scramble, shuffle, startRound, submit } from '../domain/round.js';
import { answer, due } from '../domain/schedule.js';
import { NotFoundPage } from './NotFoundPage.jsx';
import { Lines } from '../components/Lines.jsx';
import { StrokePicker } from '../components/StrokeOrder.jsx';

const REVIEW_SIZE = 10;

export function KanaPage() {
  const { script } = useParams();
  return scripts[script] ? <Kana key={script} script={scripts[script]} /> : <NotFoundPage />;
}

// Id soal = "huruf:mode". Kelompok kecil dilatih dua arah, kelompok besar cukup satu arah per huruf.
const questionsFor = items => shuffle(items.flatMap((i, n) => i.others ? [`${i.id}:baca`]
  : items.length > 5 ? [`${i.id}:${n % 2 ? 'pilih' : 'baca'}`] : [`${i.id}:baca`, `${i.id}:pilih`]));

function Kana({ script }) {
  const { progress, update } = useProgress();
  const speak = useJapaneseVoice();
  const trained = g => g.items.every(i => progress.kana[i.id]);
  const [groupId, setGroupId] = useState(() => (script.groups.find(g => !trained(g)) ?? script.groups[0]).id);
  const [round, setRound] = useState(null);
  const [turn, setTurn] = useState(0);
  const group = script.groups.find(g => g.id === groupId);
  const ready = due(progress.kana, Date.now()).filter(id => kanaById[id]?.script === script.id);
  const begin = items => { setTurn(turn + 1); setRound(startRound(questionsFor(items))); scrollToTop(); };

  if (round && !isDone(round)) {
    const [id, mode] = current(round).split(':');
    return (
      <div className="narrow">
        <button type="button" className="back" onClick={() => setRound(null)}>‹ Berhenti berlatih</button>
        <h1 tabIndex="-1">Latihan {script.name}</h1>
        <Question key={turn} id={id} mode={mode} left={round.pending.length} speak={speak}
          onAnswer={correct => update(old => {
            const now = Date.now();
            const next = countAnswer(old, now);
            return isFirstTry(round) ? { ...next, kana: answer(next.kana, id, correct, now) } : next;
          })}
          onNext={correct => { setRound(submit(round, correct)); setTurn(turn + 1); }} />
      </div>
    );
  }

  const nextGroup = script.groups[script.groups.indexOf(group) + 1];
  const other = script.id === 'hiragana' ? scripts.katakana : scripts.hiragana;
  return (
    <div className="narrow">
      <Link className="back" to="/pelajaran">‹ Semua pelajaran</Link>
      <h1 tabIndex="-1">{script.name}</h1>
      {round && (
        <div className="feedback ok" role="status">
          <h2>Latihan selesai</h2>
          <p>{firstTryCorrect(round)} dari {Object.keys(round.first).length} benar pada percobaan pertama</p>
          {nextGroup && <button type="button" className="btn primary fit" onClick={() => { setGroupId(nextGroup.id); setRound(null); }}>Lanjut ke kelompok {nextGroup.name}</button>}
        </div>
      )}
      {ready.length > 0 && (
        <div className="actions">
          <button type="button" className="btn primary" onClick={() => begin(ready.slice(0, REVIEW_SIZE).map(id => kanaById[id]))}>Ulang {Math.min(ready.length, REVIEW_SIZE)} bunyi</button>
          <span className="muted">{ready.length} bunyi sudah waktunya diulang</span>
        </div>
      )}
      <section className="section">
        <h2>Pilih kelompok</h2>
        <div className="groups">
          {script.groups.map(g => (
            <button key={g.id} type="button" lang={g.id === 'khusus' ? undefined : 'ja'} className={`btn${trained(g) ? ' trained' : ''}`} aria-pressed={g.id === groupId}
              onClick={() => { setGroupId(g.id); setRound(null); }}>{g.name}{trained(g) && <span className="sr-only" lang="id">, sudah dilatih</span>}</button>
          ))}
        </div>
      </section>
      <section className="section">
        <h2>Kelompok {group.name}</h2>
        <p><Lines text={group.note} /></p>
        <ul className={`kana-grid${group.items[0].id.length > 1 ? ' wide' : ''}`}>
          {group.items.map(i => {
            const face = <><Ja>{i.id}</Ja><br /><span className="muted">{i.reading}</span></>;
            return <li key={i.id}>{speak ? <button type="button" onClick={() => speak(speakable(i))} aria-label={`Dengarkan ${i.reading}`}>{face}</button> : <div style={{ textAlign: 'center' }}>{face}</div>}</li>;
          })}
        </ul>
        {speak && <p className="small muted">Tekan huruf untuk mendengar suara perangkat</p>}
      </section>
      {group.id !== 'khusus' && <section className="section"><h2>Urutan goresan</h2><StrokePicker key={group.id} chars={[...new Set(group.items.flatMap(i => [...i.id]))]} /></section>}
      {group.words.length > 0 && <section className="section"><h2>Kata untuk dibaca</h2><Vocab words={group.words.map(w => kanaWord[w])} /></section>}
      <button type="button" className="btn primary" onClick={() => begin(group.items)}>Latih kelompok ini</button>
      <p><Link to={`/pelajaran/kana/${other.id}`}>Buka {other.name}</Link></p>
    </div>
  );
}

function Question({ id, mode, left, speak, onAnswer, onNext }) {
  const item = kanaById[id];
  const [question] = useState(() => kanaQuestion(id, mode, shuffle));
  const [order] = useState(() => scramble(question.options));
  const [choice, setChoice] = useState(null);
  const next = useRef(null);
  const answered = choice !== null;
  useEffect(() => { if (answered) next.current.focus(); }, [answered]);

  const reading = question.mode === 'baca';
  // Katakana ditanyakan lewat hiragana supaya latihannya tidak bergantung pada huruf Latin.
  const viaHiragana = !reading && item.script === 'katakana';
  const right = choice === 0;
  return (
    <section className="section">
      <p className="small muted">Sisa {left} soal</p>
      <h2>{reading ? 'Bagaimana bunyinya?' : viaHiragana ? 'Mana katakana yang bunyinya sama?' : 'Mana huruf untuk bunyi ini?'}</h2>
      {reading ? <KanaCells text={id} className="cells kana-ask" />
        : viaHiragana ? <KanaCells text={item.hiragana} className="cells kana-ask" /> : <p className="kana-ask text">{item.reading}</p>}
      <div className="options four">
        {order.map(i => (
          <button key={i} type="button" disabled={answered} className={`btn option${answered && i === 0 ? ' right' : answered && i === choice ? ' wrong' : ''}`}
            onClick={() => { setChoice(i); onAnswer(i === 0); }}>
            <span lang={reading ? undefined : 'ja'}>{question.options[i]}</span>
            {answered && i === 0 && <span className="tag">✓ Benar</span>}
            {answered && i === choice && i !== 0 && <span className="tag">✕ Pilihanmu</span>}
          </button>
        ))}
      </div>
      {answered && (
        <div className={`feedback ${right ? 'ok' : 'no'}`} role="status">
          <h2>{right ? '✓ Benar' : '✕ Belum tepat'}</h2>
          <p><Ja>{id}</Ja> dibaca {item.reading}{!right && ', soal ini akan muncul lagi'}</p>
          <div className="actions">
            <button ref={next} type="button" className="btn primary" onClick={() => onNext(right)}>Lanjut</button>
            {speak && <button type="button" className="btn" onClick={() => speak(speakable(item))}>Dengarkan</button>}
          </div>
        </div>
      )}
    </section>
  );
}
