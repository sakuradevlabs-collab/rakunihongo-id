import { useState } from 'react';
import { Link } from 'react-router';
import { useProgress } from '../app/ProgressProvider.jsx';
import { Exercise } from '../components/Exercise.jsx';
import { Stages } from '../components/Stages.jsx';
import { exerciseById } from '../data/lessons/index.js';
import { countAnswer } from '../domain/progress.js';
import { current, firstTryCorrect, isDone, isFirstTry, startRound, submit } from '../domain/round.js';
import { PageTitle } from '../components/PageTitle.jsx';
import { answer, daysToNext, due } from '../domain/schedule.js';
import { Lines } from '../components/Lines.jsx';

const SIZE = 10;

export function ReviewPage() {
  const { progress, update } = useProgress();
  const [round, setRound] = useState(null);
  const [turn, setTurn] = useState(0);
  const ready = due(progress.exercises, Date.now()).filter(id => exerciseById[id]);
  const start = () => { setTurn(turn + 1); setRound(startRound(ready.slice(0, SIZE))); };

  if (round && !isDone(round)) {
    const id = current(round);
    const onAnswer = correct => update(old => {
      const now = Date.now();
      const next = countAnswer(old, now);
      // Tahap hanya berubah pada percobaan pertama.
      return isFirstTry(round) ? { ...next, exercises: answer(next.exercises, id, correct, now) } : next;
    });
    return (
      <div className="narrow">
        <button type="button" className="back" onClick={() => setRound(null)}>‹ Berhenti mengulang</button>
        <PageTitle jp="ふくしゅう">Ulangan</PageTitle>
        <Exercise key={turn} entry={exerciseById[id]} left={round.pending.length} retry={!isFirstTry(round)}
          onAnswer={onAnswer} onNext={correct => { setRound(submit(round, correct)); setTurn(turn + 1); }} />
      </div>
    );
  }

  const total = Object.keys(progress.exercises).length;
  return (
    <>
      <PageTitle jp="ふくしゅう">Ulangan</PageTitle>
      {round && <p className="success" role="status">Ulangan selesai, {firstTryCorrect(round)} dari {Object.keys(round.first).length} benar pada percobaan pertama</p>}
      {ready.length > 0 ? (
        <>
          <p>{ready.length} soal perlu diulang</p>
          <button type="button" className="btn primary fit" onClick={start}>Ulang {Math.min(ready.length, SIZE)} soal</button>
        </>
      ) : total > 0 ? <p><Lines text={`Tidak ada yang perlu diulang sekarang\nSoal terdekat muncul ${daysToNext(progress.exercises, Date.now())} hari lagi`} /></p>
        : <><p><Lines text={'Belum ada soal\nSelesaikan satu pola, lalu soalnya muncul di sini besok'} /></p><Link className="btn primary fit" to="/pelajaran">Buka pelajaran</Link></>}
      <section className="section">
        <h2>Tahap ingatan</h2>
        <Stages queue={progress.exercises} label="Jumlah soal per tahap ingatan" />
        <p className="small muted"><Lines text={'Jawaban benar menaikkan soal satu tahap, jawaban salah menurunkannya\nAngka hari adalah jeda sampai soal muncul lagi'} /></p>
      </section>
    </>
  );
}
