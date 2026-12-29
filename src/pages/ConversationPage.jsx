import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router';
import { Chibi } from '../components/Chibi.jsx';
import { scrollToTop } from '../app/smoothScroll.js';
import { useProgress } from '../app/ProgressProvider.jsx';
import { Exercise } from '../components/Exercise.jsx';
import { SaveButton } from '../components/SaveButton.jsx';
import { Ja } from '../components/Japanese.jsx';
import { conversations } from '../data/conversations/index.js';
import { exerciseById } from '../data/lessons/index.js';
import { countAnswer, resumeStep, setStep, STEPS } from '../domain/progress.js';
import { current, firstTryCorrect, isDone, isFirstTry, scramble, startRound, submit } from '../domain/round.js';
import { enroll } from '../domain/schedule.js';
import { NotFoundPage } from './NotFoundPage.jsx';
import { Lines } from '../components/Lines.jsx';

// Langkahnya sama dengan pelajaran pola, hanya 'susun' diganti simulasi.
const STEP_NAMES = { pola: 'Dialog', paham: 'Paham', susun: 'Simulasi', rangkum: 'Rangkuman' };

export function ConversationPage() {
  const { slug } = useParams();
  const talk = conversations.find(c => c.slug === slug);
  return talk ? <Conversation key={slug} talk={talk} /> : <NotFoundPage />;
}

function Conversation({ talk }) {
  const { progress, update } = useProgress();
  const names = Object.keys(talk.roles);
  const quizRound = () => startRound(talk.quiz.map(q => q.id));
  const [step, setStepName] = useState(() => resumeStep(progress, talk.id));
  const [round, setRound] = useState(quizRound);
  const [turn, setTurn] = useState(0);
  const [role, setRole] = useState(names[0]);
  const [score, setScore] = useState({});

  const go = name => {
    setStepName(name);
    if (name === 'paham') setRound(quizRound());
    update(old => {
      const now = Date.now();
      const next = setStep(old, talk.id, name, now);
      return name === 'rangkum' ? { ...next, exercises: enroll(next.exercises, talk.quiz.map(q => q.id), now) } : next;
    });
    scrollToTop();
    document.querySelector('main h1')?.focus({ preventScroll: true });
  };
  const count = () => update(old => countAnswer(old, Date.now()));
  const at = STEPS.indexOf(step);
  const otherRole = names.find(n => n !== role);

  return (
    <div className="narrow">
      <Link className="back" to="/pelajaran">‹ Semua pelajaran</Link>
      <h1 tabIndex="-1">Percakapan: {talk.title}</h1>
      <ol className="steps" aria-label="Langkah percakapan">
        {STEPS.map((s, i) => <li key={s} className={i < at ? 'past' : undefined} aria-current={i === at ? 'step' : undefined}>{STEP_NAMES[s]}</li>)}
      </ol>

      {step === 'pola' && <Reading talk={talk} me={names[0]} onNext={() => go('paham')} />}
      {step === 'paham' && !isDone(round) && (
        <Exercise key={turn} entry={exerciseById[current(round)]} left={round.pending.length} retry={!isFirstTry(round)} onAnswer={count}
          onNext={correct => {
            const after = submit(round, correct);
            setTurn(turn + 1);
            setRound(after);
            if (isDone(after)) { setScore({ ...score, paham: firstTryCorrect(after) }); go('susun'); }
          }} />
      )}
      {step === 'susun' && <Simulation key={role} talk={talk} role={role} onAnswer={count} onDone={good => { setScore({ ...score, [role]: good }); go('rangkum'); }} />}
      {step === 'rangkum' && (
        <section className="section summary">
          <div className="pair"><Chibi pose="boy-front" /><Chibi pose="girl-front" delay={0.1} /></div>
          <h2>Percakapan selesai</h2>
          {score.paham !== undefined && <p>Pemahaman: {score.paham} dari {talk.quiz.length} benar pada percobaan pertama</p>}
          {score[role] !== undefined && <p>Simulasi sebagai {talk.roles[role]}: {score[role]} dari {talk.lines.filter(l => l.who === role).length} langsung tepat</p>}
          <p className="muted">Soal pemahaman percakapan ini akan muncul di Ulangan mulai besok</p>
          <div className="actions">
            <button type="button" className="btn primary" onClick={() => { setRole(otherRole); go('susun'); }}>Simulasi sebagai {talk.roles[otherRole]}</button>
            <button type="button" className="btn" onClick={() => go('pola')}>Baca dialog lagi</button>
            <Link className="btn" to={`/mendengar/percakapan/${talk.slug}`}>Latihan mendengar</Link>
            <Link className="btn" to="/pelajaran">Semua pelajaran</Link>
          </div>
        </section>
      )}
    </div>
  );
}

const Line = ({ line, me, talk, translate }) => (
  <li className={line.who === me ? 'me' : undefined}>
    <span className="who">{talk.roles[line.who]}</span>
    <Ja>{line.jp}</Ja>
    {translate && <span className="muted"><Lines text={line.arti} /></span>}
  </li>
);

function Reading({ talk, me, onNext }) {
  const [translate, setTranslate] = useState(true);
  return (
    <>
      <p><Lines text={talk.context} /></p>
      <button type="button" className="btn fit" aria-pressed={translate} onClick={() => setTranslate(!translate)}>{translate ? 'Sembunyikan arti' : 'Tampilkan arti'}</button>
      <ol className="dialog">{talk.lines.map((l, i) => <Line key={i} line={l} me={me} talk={talk} translate={translate} />)}</ol>
      <section className="section">
        <h2>Ungkapan penting</h2>
        <dl className="details stacked">{talk.expressions.map(([jp, text]) => <div key={jp}><Ja as="dt">{jp}</Ja><dd><Lines text={text} /></dd></div>)}</dl>
      </section>
      <SaveButton id={`c:${talk.id}`} what="percakapan" />
      <button type="button" className="btn primary" onClick={onNext}>Mulai soal pemahaman</button>
    </>
  );
}

// Lawan bicara berbicara dulu, lalu pelajar memilih ucapannya sendiri.
function Simulation({ talk, role, onAnswer, onDone }) {
  const nextMine = from => { const i = talk.lines.findIndex((l, n) => n >= from && l.who === role); return i < 0 ? talk.lines.length : i; };
  const [at, setAt] = useState(() => nextMine(0));
  const [good, setGood] = useState(0);
  const [tried, setTried] = useState([]); // pilihan yang sudah ditekan pada giliran ini
  const next = useRef(null);
  const line = talk.lines[at];
  const options = line ? [line.jp, ...line.wrong] : [];
  const [orders] = useState(() => talk.lines.map(l => scramble([l.jp, ...l.wrong])));
  const correct = tried.includes(0);
  const finished = at >= talk.lines.length;
  useEffect(() => { if (correct || finished) next.current?.focus(); }, [correct, finished]);

  const feedback = useRef(null);
  useEffect(() => { if (tried.length && !correct) feedback.current?.scrollIntoView({ block: 'nearest' }); }, [tried, correct]);

  const pick = i => {
    onAnswer(i === 0);
    if (i === 0 && tried.length === 0) setGood(good + 1);
    setTried([...tried, i]);
  };
  return (
    <section className="section">
      <p><Lines text={`Kamu menjadi ${talk.roles[role]}\nPilih ucapan yang tepat untuk setiap giliran`} /></p>
      <ol className="dialog">{talk.lines.slice(0, at + (correct ? 1 : 0)).map((l, i) => <Line key={i} line={l} me={role} talk={talk} translate />)}</ol>
      {finished ? <button ref={next} type="button" className="btn primary" onClick={() => onDone(good)}>Lihat rangkuman</button> : (
        <>
          {!correct && (
            <>
              <h2>Apa yang kamu ucapkan?</h2>
              <p className="muted">Maksudnya: <Lines text={line.arti} /></p>
              <div className="options">
                {orders[at].map(i => (
                  <button key={i} type="button" className={`btn option${tried.includes(i) ? ' wrong' : ''}`} disabled={tried.includes(i)} onClick={() => pick(i)}>
                    <Ja>{options[i]}</Ja>{tried.includes(i) && <span className="tag">✕ Belum tepat</span>}
                  </button>
                ))}
              </div>
            </>
          )}
          {tried.length > 0 && (
            <div ref={feedback} className={`feedback ${correct ? 'ok' : 'no'}`} role="status">
              <h2>{correct ? '✓ Tepat' : '✕ Coba pilihan lain'}</h2>
              <p><Lines text={line.why} /></p>
              {correct && <button ref={next} type="button" className="btn primary" onClick={() => { setAt(nextMine(at + 1)); setTried([]); }}>Lanjut</button>}
            </div>
          )}
        </>
      )}
    </section>
  );
}
