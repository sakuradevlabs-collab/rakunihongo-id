// Aturan ujian latihan. questions berasal dari buildExam di data/exam.
import { countAnswers } from './progress.js';
import { enroll } from './schedule.js';

const KEEP = 20;
const SECTION_IDS = ['kata', 'pola', 'baca'];

export const startExam = (progress, level, seed, minutes, now) => ({ ...progress, exam: { level, seed, startedAt: now, endsAt: minutes ? now + minutes * 60000 : null, answers: {}, marks: {} } });
export const setAnswer = (progress, i, choice) => ({ ...progress, exam: { ...progress.exam, answers: { ...progress.exam.answers, [i]: choice } } });
export function toggleMark(progress, i) {
  const { [i]: had, ...rest } = progress.exam.marks;
  return { ...progress, exam: { ...progress.exam, marks: had ? rest : { ...progress.exam.marks, [i]: true } } };
}

export const scoreExam = (questions, answers) => SECTION_IDS.map(id => {
  const own = questions.map((q, i) => ({ q, i })).filter(x => x.q.section === id);
  return [own.filter(({ q, i }) => answers[i] === q.answer).length, own.length];
});

// Soal tata bahasa yang salah atau kosong masuk ulangan.
export function finishExam(progress, questions, now) {
  const { exam } = progress;
  if (!exam) return progress;
  const end = exam.endsAt ? Math.min(now, exam.endsAt) : now;
  const wrong = questions.filter((q, i) => q.exercise && exam.answers[i] !== q.answer).map(q => q.exercise);
  const result = { level: exam.level, seed: exam.seed, at: now, took: end - exam.startedAt, answers: exam.answers, ids: questions.map(q => q.id), scores: scoreExam(questions, exam.answers) };
  const next = countAnswers(progress, Object.keys(exam.answers).length, now);
  return { ...next, exercises: enroll(next.exercises, wrong, now), exam: null, exams: [result, ...progress.exams].slice(0, KEEP) };
}
