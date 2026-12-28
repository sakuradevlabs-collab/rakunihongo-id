// Ujian latihan. Satu benih (seed) selalu menghasilkan paket soal yang sama, jadi yang disimpan cukup benih dan jawabannya.
// Teks bacaan ditulis sendiri di bacaan.txt. STATUS: PERLU_CEK.
import text from './bacaan.txt?raw';
import { seeded } from '../../domain/random.js';
import { shuffle } from '../../domain/round.js';
import { kanjiById, kanjiQuestion, levelById } from '../kanji/index.js';
import { lessons } from '../lessons/index.js';
import { quizWordsIn, wordQuestion } from '../wordQuiz.js';

export function parsePassages(source) {
  const out = [];
  for (const line of source.split('\n').filter(Boolean)) {
    const head = line.match(/^=== (n[54])-(\d+) \| (.+)$/);
    const p = out.at(-1);
    if (head) out.push({ id: `${head[1]}-${head[2]}`, level: head[1], title: head[3], lines: [], questions: [] });
    else if (line.startsWith('? ')) p.questions.push({ q: line.slice(2), options: [], why: '' });
    else if (line.startsWith('+ ')) p.questions.at(-1).options.unshift(line.slice(2));
    else if (line.startsWith('- ')) p.questions.at(-1).options.push(line.slice(2));
    else if (line.startsWith('! ')) p.questions.at(-1).why = line.slice(2);
    else p.lines.push(line);
  }
  return out;
}
export const passages = parsePassages(text);

export const SECTIONS = [['kata', 'Kanji dan kosakata'], ['pola', 'Tata bahasa'], ['baca', 'Membaca']];
export const EXAMS = {
  n5: { name: 'N5', from: 1, to: 25, minutes: 30, passages: 3 },
  n4: { name: 'N4', from: 26, to: 50, minutes: 35, passages: 2 },
};
export const LIMIT_WORDS = 15;

const mix = (q, rng) => {
  const order = shuffle(q.options.map((_, i) => i), rng);
  return { ...q, options: order.map(i => q.options[i]), answer: order.indexOf(0) };
};

export function buildExam(level, seed) {
  const exam = EXAMS[level];
  const rng = seeded(seed);
  const kanji = shuffle(levelById[level].items, rng).slice(0, 8).map((k, i) => {
    const mode = i < 5 ? 'baca' : 'arti';
    const q = kanjiQuestion(k.id, mode, rng);
    const why = mode === 'baca' ? `${q.word.kanji} dibaca ${q.word.kana} dan berarti ${q.word.arti}` : `${k.id} berarti ${kanjiById[k.id].arti}, seperti pada ${k.words[0].kanji}（${k.words[0].kana}）`;
    return { id: `k:${k.id}:${mode}`, section: 'kata', q: mode === 'baca' ? 'Bagaimana cara membaca kata ini?' : 'Apa arti kanji ini?', jp: mode === 'baca' ? q.word.kanji : k.id, options: q.options, lang: mode === 'baca' ? 'ja' : 'id', why, link: `/kanji/huruf/${k.id}`, linkText: `Buka kanji ${k.id}` };
  });
  const pool = quizWordsIn(exam.from, exam.to);
  const words = shuffle(pool, rng).slice(0, LIMIT_WORDS - kanji.length).map((w, i) => {
    const mode = i % 2 ? 'kana' : 'arti';
    const q = wordQuestion(w, pool, mode, rng);
    return { id: `w:${w.id}:${mode}`, section: 'kata', q: mode === 'arti' ? 'Apa arti kata ini?' : `Mana kata Jepang untuk “${w.arti}”?`, jp: mode === 'arti' ? w.kana : '', options: q.options, lang: mode === 'arti' ? 'id' : 'ja', why: `${w.kana} berarti ${w.arti}`, link: `/kosakata/${w.babs[0]}`, linkText: `Buka kosakata Bab ${w.babs[0]}` };
  });
  // Satu soal per pola, dan hanya soal yang pilihannya berbahasa Jepang.
  const patterns = lessons.filter(l => l.number >= exam.from && l.number <= exam.to).flatMap(l => l.patterns.map(p => ({ p, bab: l.number, items: p.quiz.filter(x => x.lang === 'ja' && x.jp && x.answer === 0) }))).filter(x => x.items.length);
  const grammar = shuffle(patterns, rng).slice(0, 15).sort((a, b) => a.bab - b.bab).map(({ p, bab, items }) => {
    const x = items[Math.floor(rng() * items.length)];
    return { id: `g:${x.id}`, exercise: x.id, section: 'pola', q: x.q, jp: x.jp, options: x.options, lang: 'ja', why: x.why, link: `/pelajaran/${bab}/${p.id}`, linkText: `Buka pola ini di Bab ${bab}` };
  });
  const reading = shuffle(passages.filter(p => p.level === level), rng).slice(0, exam.passages).flatMap(p => p.questions.map((x, i) => (
    { id: `r:${p.id}:${i}`, section: 'baca', passage: p, q: x.q, qLang: 'ja', jp: '', options: x.options, lang: 'ja', why: x.why })));
  return [...kanji, ...words, ...grammar, ...reading].map(q => mix(q, rng));
}
export const examSize = level => LIMIT_WORDS + 15 + EXAMS[level].passages * passages.find(p => p.level === level).questions.length;
