// Bab 1 pola 1-5 ditulis di bab1.js. Soal pola lain ada di latihan-*.txt (format di parseLatihan.js).
// Rumus, arti, fungsi, penjelasan, contoh, dan catatan diambil dari data/patterns. STATUS: PERLU_CEK.
import { bab1 } from './bab1.js';
import l1 from './latihan-01-04.txt?raw';
import l2 from './latihan-05-07.txt?raw';
import l3 from './latihan-08-10.txt?raw';
import l4 from './latihan-11-13.txt?raw';
import l5 from './latihan-14-17.txt?raw';
import l6 from './latihan-18-21.txt?raw';
import l7 from './latihan-22-25.txt?raw';
import l8 from './latihan-26-29.txt?raw';
import l9 from './latihan-30-33.txt?raw';
import l10 from './latihan-34-37.txt?raw';
import l11 from './latihan-38-41.txt?raw';
import l12 from './latihan-42-45.txt?raw';
import l13 from './latihan-46-50.txt?raw';
import { parseLatihan } from './parseLatihan.js';
import { patternById, patternChapters } from '../patterns/index.js';
import { conversations } from '../conversations/index.js';
import { wordByRef } from '../vocabulary.js';

const written = Object.fromEntries([...bab1.patterns, ...[l1, l2, l3, l4, l5, l6, l7, l8, l9, l10, l11, l12, l13].flatMap(parseLatihan)].map(p => [p.id, p]));

const assemble = ({ id }) => {
  const p = written[id];
  if (!p) throw new Error('Pola belum punya soal: ' + id);
  const { rumus, arti, fungsi, jelas, catat, contoh } = patternById[id];
  return { explain: [jelas], examples: contoh, mark: [p.cell], ...p, rumus, arti, fungsi, catat, vocab: p.vocab.map(wordByRef) };
};

export const lessons = patternChapters.map(c => ({
  number: c.no,
  title: c.no === 1 ? bab1.title : c.title,
  subtitle: c.theme,
  status: 'PERLU_CEK',
  patterns: c.patterns.map(assemble),
}));
export const lessonPatternIds = lessons.flatMap(l => l.patterns).map(p => p.id);

export const lessonPatternById = {};
export const exerciseById = {};
for (const lesson of lessons) for (const pattern of lesson.patterns) {
  lessonPatternById[pattern.id] = { pattern, lesson };
  for (const item of pattern.quiz) exerciseById[item.id] = { item, type: 'quiz', pattern };
  for (const item of pattern.arrange) exerciseById[item.id] = { item, type: 'arrange', pattern };
}
// Soal percakapan ikut masuk ulangan.
for (const c of conversations) for (const item of c.quiz) exerciseById[item.id] = { item, type: 'quiz', pattern: { mark: [], vocab: c.vocab } };
