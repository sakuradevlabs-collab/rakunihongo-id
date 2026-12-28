// Bentuk data progres satu pelajar. Tidak tahu di mana data disimpan.
import { STAGES } from './schedule.js';

export const freshProgress = () => ({ v: 1, patterns: {}, exercises: {}, cards: {}, kana: {}, days: {} });

const isObject = x => x !== null && typeof x === 'object' && !Array.isArray(x);
const pick = (source, valid) => Object.fromEntries(Object.entries(isObject(source) ? source : {}).filter(([, x]) => valid(x)));
const isRecord = x => isObject(x) && Number.isInteger(x.stage) && x.stage >= 0 && x.stage < STAGES.length && Number.isFinite(x.due) && Number.isFinite(x.at);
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
