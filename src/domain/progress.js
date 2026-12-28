// Bentuk data progres satu pelajar. Tidak tahu di mana data disimpan.
import { STAGES } from './schedule.js';

export const freshProgress = () => ({ v: 1, patterns: {}, exercises: {}, cards: {}, kana: {}, kanji: {}, saved: {}, notes: {}, games: {}, exam: null, exams: [], days: {} });

const isObject = x => x !== null && typeof x === 'object' && !Array.isArray(x);
const pick = (source, valid) => Object.fromEntries(Object.entries(isObject(source) ? source : {}).filter(([, x]) => valid(x)));
const isRecord = x => isObject(x) && Number.isInteger(x.stage) && x.stage >= 0 && x.stage < STAGES.length && Number.isFinite(x.due) && Number.isFinite(x.at);
const isNote = x => isObject(x) && ['title', 'text', 'link'].every(k => typeof x[k] === 'string') && Number.isFinite(x.at);
const isAnswers = x => isObject(x) && Object.values(x).every(Number.isInteger);
const isExam = x => isObject(x) && ['n5', 'n4'].includes(x.level) && Number.isInteger(x.seed) && isAnswers(x.answers) && isObject(x.marks) && Number.isFinite(x.startedAt) && (x.endsAt === null || Number.isFinite(x.endsAt));
const isResult = x => isObject(x) && ['n5', 'n4'].includes(x.level) && Number.isInteger(x.seed) && Number.isFinite(x.at) && Number.isFinite(x.took) && isAnswers(x.answers)
  && Array.isArray(x.ids) && Array.isArray(x.scores) && x.scores.length === 3 && x.scores.every(s => Array.isArray(s) && s.length === 2 && s.every(Number.isInteger));
export const STEPS = ['pola', 'paham', 'susun', 'rangkum'];

// Membuang catatan rusak. Mengembalikan null jika ini bukan data progres RAKUNIHONGO.ID.
export function parseProgress(data) {
  if (!isObject(data) || data.v !== 1 || !isObject(data.patterns)) return null;
  return {
    v: 1,
    patterns: pick(data.patterns, x => isObject(x) && STEPS.includes(x.step) && typeof x.done === 'boolean'),
    exercises: pick(data.exercises, isRecord),
    cards: pick(data.cards, isRecord),
    kana: pick(data.kana, isRecord),
    kanji: pick(data.kanji, isRecord),
    saved: pick(data.saved, Number.isFinite),
    notes: pick(data.notes, isNote),
    games: pick(data.games, x => isObject(x) && Number.isFinite(x.best) && Number.isInteger(x.plays)),
    exam: isExam(data.exam) ? data.exam : null,
    exams: (Array.isArray(data.exams) ? data.exams : []).filter(isResult),
    days: pick(data.days, x => Number.isInteger(x) && x > 0),
  };
}

export const patternStatus = (progress, id) => !progress.patterns[id] ? 'baru' : progress.patterns[id].done ? 'selesai' : 'sedang';
export const nextPattern = (progress, ids) => ids.find(id => patternStatus(progress, id) !== 'selesai') ?? null;
export const resumeStep = (progress, id) => patternStatus(progress, id) === 'sedang' ? progress.patterns[id].step : 'pola';

export function setStep(progress, id, step, now) {
  const done = step === 'rangkum' || !!progress.patterns[id]?.done;
  return { ...progress, patterns: { ...progress.patterns, [id]: { step, done, at: now } } };
}

// Tanggal menurut jam perangkat, bukan UTC.
export function dayKey(now) {
  const d = new Date(now);
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-');
}
export const countAnswer = (progress, now) => {
  const key = dayKey(now);
  return { ...progress, days: { ...progress.days, [key]: (progress.days[key] || 0) + 1 } };
};
export const countAnswers = (progress, n, now) => {
  const key = dayKey(now);
  return n > 0 ? { ...progress, days: { ...progress.days, [key]: (progress.days[key] || 0) + n } } : progress;
};

export function toggleSaved(progress, id, now) {
  const { [id]: had, ...rest } = progress.saved;
  return { ...progress, saved: had ? rest : { ...progress.saved, [id]: now } };
}

// lower: true untuk permainan yang nilainya makin kecil makin baik.
export function recordGame(progress, key, score, lower = false) {
  const old = progress.games[key];
  const best = !old ? score : lower ? Math.min(old.best, score) : Math.max(old.best, score);
  return { ...progress, games: { ...progress.games, [key]: { best, plays: (old?.plays ?? 0) + 1 } } };
}

// Catatan pribadi: { title, text, link, at }. link = id materi, misalnya "bab-3", atau kosong.
export const saveNote = (progress, id, { title, text, link }, now) => ({ ...progress, notes: { ...progress.notes, [id]: { title: title.trim(), text: text.trim(), link, at: now } } });
export function deleteNote(progress, id) {
  const { [id]: gone, ...rest } = progress.notes;
  return { ...progress, notes: rest };
}
