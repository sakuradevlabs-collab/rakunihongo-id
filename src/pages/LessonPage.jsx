import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { Chibi } from '../components/Chibi.jsx';
import { scrollToTop } from '../app/smoothScroll.js';
import { useProgress } from '../app/ProgressProvider.jsx';
import { Exercise } from '../components/Exercise.jsx';
import { Formula } from '../components/Japanese.jsx';
import { PatternDetails } from '../components/PatternDetails.jsx';
import { SaveButton } from '../components/SaveButton.jsx';
import { Stamp } from '../components/Stamp.jsx';
import { Vocab } from '../components/Vocab.jsx';
import { exerciseById, lessonPatternById } from '../data/lessons/index.js';
import { countAnswer, nextPattern, resumeStep, setStep, STEPS } from '../domain/progress.js';
import { current, firstTryCorrect, isDone, isFirstTry, startRound, submit } from '../domain/round.js';
import { enroll } from '../domain/schedule.js';
import { NotFoundPage } from './NotFoundPage.jsx';

const STEP_NAMES = { pola: 'Pola', paham: 'Paham', susun: 'Susun', rangkum: 'Rangkuman' };

export function LessonPage() {
  const { bab, patternId } = useParams();
  const entry = lessonPatternById[patternId];
  if (!entry || String(entry.lesson.number) !== bab) return <NotFoundPage />;
  return <Lesson key={patternId} {...entry} />;
}

const roundFor = (pattern, step) => {
  const list = { paham: pattern.quiz, susun: pattern.arrange }[step];
  return list ? startRound(list.map(x => x.id)) : null;
};

function Lesson({ pattern, lesson }) {
  const { progress, update } = useProgress();
  const [step, setStepName] = useState(() => resumeStep(progress, pattern.id));
  const [round, setRound] = useState(() => roundFor(pattern, step));
  const [turn, setTurn] = useState(0);
  const [score, setScore] = useState({});

  const go = name => {
    setStepName(name);
    setRound(roundFor(pattern, name));
    update(old => {
      const now = Date.now();
      const next = setStep(old, pattern.id, name, now);
      if (name !== 'rangkum') return next;
      return { ...next, exercises: enroll(next.exercises, [...pattern.quiz, ...pattern.arrange].map(x => x.id), now) };
    });
    scrollToTop();
    document.querySelector('main h1')?.focus({ preventScroll: true });
  };

  const onNext = correct => {
    const after = submit(round, correct);
    setTurn(turn + 1);
    if (!isDone(after)) return setRound(after);
    setScore({ ...score, [step]: firstTryCorrect(after) });
    go(step === 'paham' ? 'susun' : 'rangkum');
  };

  const at = STEPS.indexOf(step);
  return (
    <div className="narrow">
      <Link className="back" to={`/pelajaran/${lesson.number}`}>‹ Bab {lesson.number}</Link>
      <h1 tabIndex="-1" className="lesson-title"><Formula text={pattern.rumus} /></h1>
      <ol className="steps" aria-label="Langkah pelajaran">
        {STEPS.map((s, i) => <li key={s} className={i < at ? 'past' : undefined} aria-current={i === at ? 'step' : undefined}>{STEP_NAMES[s]}</li>)}
      </ol>

      {step === 'pola' && (
        <>
          <PatternDetails pattern={pattern} explain={pattern.explain} examples={pattern.examples} marks={pattern.mark} heading="p" />
          <section className="section"><h2>Kosakata</h2><Vocab words={pattern.vocab} /></section>
          <SaveButton id={`p:${pattern.id}`} what="pola" />
          <button type="button" className="btn primary" onClick={() => go('paham')}>Mulai soal pemahaman</button>
        </>
      )}
      {round && (
        <Exercise key={turn} entry={exerciseById[current(round)]} left={round.pending.length} retry={!isFirstTry(round)} showVocab
          onAnswer={() => update(old => countAnswer(old, Date.now()))} onNext={onNext} />
      )}
      {step === 'rangkum' && <Summary lesson={lesson} score={score} next={nextPattern(progress, lesson.patterns.map(p => p.id))} />}
    </div>
  );
}

function Summary({ lesson, score, next }) {
  return (
    <section className="section summary">
      {!next && <Stamp draw label={`Hanamaru: Bab ${lesson.number} selesai`} />}
      {next && <Chibi pose="girl-front" />}
      <h2>{next ? 'Pola ini selesai' : `Bab ${lesson.number} selesai`}</h2>
      {score.paham !== undefined && <p>Pemahaman: {score.paham} dari 5 benar pada percobaan pertama</p>}
      {score.susun !== undefined && <p>Susun kalimat: {score.susun} dari 5 benar pada percobaan pertama</p>}
      <p className="muted">10 soal pola ini akan muncul di Ulangan mulai besok</p>
      <div className="actions">
        {next && <Link className="btn primary" to={`/pelajaran/${lesson.number}/${next}`}>Pola berikutnya</Link>}
        <Link className="btn" to={`/pelajaran/${lesson.number}`}>Kembali ke Bab {lesson.number}</Link>
      </div>
    </section>
  );
}
