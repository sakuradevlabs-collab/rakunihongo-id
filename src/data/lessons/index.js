import { bab1 } from './bab1.js';
import { patternById } from '../patterns/index.js';
import { conversations } from '../conversations/index.js';
import { wordByKana } from '../vocabulary.js';

const assemble = chapter => ({
  ...chapter,
  patterns: chapter.patterns.map(p => {
    const { rumus, arti, fungsi, catat } = patternById[p.id];
    return { ...p, rumus, arti, fungsi, catat, mark: p.mark ?? [p.cell], vocab: p.vocab.map(kana => wordByKana[kana]) };
  }),
});

// Tambah bab baru di sini; halaman, ulangan, dan progres ikut otomatis.
export const lessons = [bab1].map(assemble);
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
