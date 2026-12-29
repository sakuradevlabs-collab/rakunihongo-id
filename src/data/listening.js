import { shuffle } from '../domain/round.js';
import { conversations } from './conversations/index.js';
import { patternChapters } from './patterns/index.js';
import { quizWordsIn, wordQuestion } from './wordQuiz.js';

export const RANGES = Array.from({ length: 10 }, (_, i) => [i * 5 + 1, i * 5 + 5]);
export const rangeOptions = RANGES.map(([a, b], i) => [String(i), `Bab ${a}–${b}`]);
export const ROUND = 10;

const inRange = ([from, to]) => patternChapters.filter(c => c.no >= from && c.no <= to);

// Setiap soal: { jp, arti, options }. Pilihan pertama adalah kunci.
export function wordRound(range, rng) {
  // Satu huruf seperti は terlalu pendek untuk dikenali dari suara saja.
  const pool = quizWordsIn(...range).filter(w => w.kana.length > 1);
  return shuffle(pool, rng).slice(0, ROUND).map(w => ({ jp: w.kana, arti: w.arti, options: wordQuestion(w, pool, 'arti', rng).options }));
}

// Pengecohnya contoh lain dari pola yang sama, jadi kata-katanya yang harus didengarkan.
export function sentenceRound(range, rng) {
  const all = inRange(range).flatMap(c => c.patterns.flatMap(p => p.contoh.map(e => ({ e, others: p.contoh.filter(o => o.arti !== e.arti) }))));
  const once = all.filter((x, i) => all.findIndex(y => y.e.jp === x.e.jp) === i);
  return shuffle(once, rng).slice(0, ROUND).map(({ e, others }) => ({ jp: e.jp, arti: e.arti, options: [e.arti, ...shuffle(others, rng).slice(0, 3).map(o => o.arti)] }));
}

// Hanya soal tentang isi percakapan. Soal yang memperlihatkan kalimat Jepang tidak cocok untuk latihan mendengar.
export const talkQuestions = talk => talk.quiz.filter(q => q.lang === 'id' && !q.jp);
export const listeningTalks = conversations.filter(c => talkQuestions(c).length > 0);
