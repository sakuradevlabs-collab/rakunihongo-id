import { expect, test } from 'vitest';
import { conversations } from '../src/data/conversations/index.js';
import { exerciseById, lessons } from '../src/data/lessons/index.js';
import { patternChapters } from '../src/data/patterns/index.js';
import { searchPatterns } from '../src/data/patterns/parse.js';
import { scripts } from '../src/data/kana.js';
import { vocabulary } from '../src/data/vocabulary.js';

const KANJI = /[\u4e00-\u9fff々]/;
const LATIN = /[A-Za-z]/;
const kanaOnly = text => expect(text, text).not.toMatch(KANJI) || expect(text, text).not.toMatch(LATIN);
const all = lessons.flatMap(l => l.patterns);

test('setiap pola pelajaran punya 5 contoh, 5 soal, 5 latihan susun, dan kosakata terdaftar', () => {
  for (const p of all) {
    expect([p.examples.length, p.quiz.length, p.arrange.length], p.id).toEqual([5, 5, 5]);
    for (const key of ['rumus', 'arti', 'fungsi', 'catat']) expect(p[key], `${p.id} ${key}`).toBeTruthy();
    expect(p.vocab.every(Boolean), p.id).toBe(true);
  }
});

test('setiap soal punya pembahasan, pilihan berbeda, dan id unik', () => {
  const ids = [...all.flatMap(p => [...p.quiz, ...p.arrange]), ...conversations.flatMap(c => c.quiz)].map(x => x.id);
  expect(Object.keys(exerciseById)).toHaveLength(ids.length);
  for (const { item, type } of Object.values(exerciseById)) {
    expect(item.why, item.id).toBeTruthy();
    if (type === 'quiz') expect(new Set(item.options).size, item.id).toBe(3);
  }
});

test('potongan kata membentuk persis kalimat jawaban', () => {
  const bare = s => s.replace(/\s/g, '');
  for (const p of all) for (const a of p.arrange) expect(a.chips.join(''), a.id).toBe(bare(a.answer));
});

test('contoh, soal, dan kosakata hanya kana', () => {
  for (const p of all) {
    for (const e of p.examples) kanaOnly(e.jp);
    for (const q of p.quiz) { kanaOnly(q.jp); if (q.lang === 'ja') q.options.forEach(kanaOnly); }
    for (const a of p.arrange) a.chips.forEach(kanaOnly);
  }
  vocabulary.forEach(w => kanaOnly(w.kana));
  for (const c of patternChapters) for (const p of c.patterns) for (const e of p.contoh) { kanaOnly(e.jp); if (e.ubah) kanaOnly(e.ubah); }
});

test('50 bab pola berurutan, tiap pola lengkap dengan 5 contoh', () => {
  expect(patternChapters.map(c => c.no)).toEqual(Array.from({ length: 50 }, (_, i) => i + 1));
  for (const c of patternChapters) for (const p of c.patterns) {
    expect(p.contoh.length, p.id).toBe(5);
    for (const key of ['rumus', 'arti', 'fungsi', 'jelas', 'catat']) expect(p[key], `${p.id} ${key}`).toBeTruthy();
  }
});

test('pencarian mengabaikan spasi', () => {
  expect(searchPatterns(patternChapters, 'てください').length).toBeGreaterThan(0);
  expect(searchPatterns(patternChapters, '  ')).toEqual([]);
});

test('kalimat tidak diakhiri titik', () => {
  const texts = [];
  const walk = v => { if (typeof v === 'string') texts.push(v); else if (v && typeof v === 'object') Object.values(v).forEach(walk); };
  walk([lessons, conversations, patternChapters, scripts, vocabulary]);
  // "..." berarti bagian yang diisi sendiri, jadi boleh.
  expect(texts.filter(t => /。|[^.\s]\.(?=\s|$|[)”"」])/.test(t))).toEqual([]);
});

test('semua pola Bab 1-50 punya pelajaran', () => {
  expect(lessons.map(l => l.number)).toEqual(patternChapters.map(c => c.no));
  expect(all.map(p => p.id)).toEqual(patternChapters.flatMap(c => c.patterns).map(p => p.id));
});

test('setiap percakapan bisa disimulasikan dari dua sisi', () => {
  expect(new Set(conversations.map(c => c.slug)).size).toBe(conversations.length);
  for (const c of conversations) {
    expect(c.quiz.length, c.slug).toBe(5);
    expect(Object.keys(c.roles).length, c.slug).toBe(2);
    for (const role of Object.keys(c.roles)) expect(c.lines.filter(l => l.who === role).length, c.slug).toBeGreaterThan(2);
    for (const l of c.lines) { [l.jp, ...l.wrong].forEach(kanaOnly); expect(new Set([l.jp, ...l.wrong]).size, l.jp).toBe(3); }
  }
});
