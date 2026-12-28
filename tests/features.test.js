import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { buildExam, EXAMS, examSize, passages } from '../src/data/exam/index.js';
import { allKanji, kanjiQuestion, levels, MODES } from '../src/data/kanji/index.js';
import { dictionary, examplesFor, searchDictionary } from '../src/data/dictionary.js';
import { exerciseById } from '../src/data/lessons/index.js';
import { quizWords, wordQuestion } from '../src/data/wordQuiz.js';
import { finishExam, scoreExam, setAnswer, startExam, toggleMark } from '../src/domain/exam.js';
import { freshProgress, parseProgress, deleteNote, recordGame, saveNote, toggleSaved } from '../src/domain/progress.js';
import { seeded } from '../src/domain/random.js';

const HAN = /[\u4e00-\u9fff々]/;
const KANA = /^[ぁ-ゖァ-ヶー]+$/;
const strokes = kind => Object.fromEntries(readFileSync(new URL(`../src/data/strokes/${kind}.txt`, import.meta.url), 'utf8').split('\n').filter(l => l && !l.startsWith('#')).map(l => [l[0], l.split('|').slice(1)]));

test('daftar kanji lengkap, tanpa kembar, dan setiap kanji punya bacaan, contoh, dan goresan', () => {
  expect(levels.map(l => l.items.length)).toEqual([80, 166]);
  expect(new Set(allKanji.map(k => k.id)).size).toBe(246);
  const data = strokes('kanji');
  for (const k of allKanji) {
    expect(k.arti && (k.on || k.kun), k.id).toBeTruthy();
    expect(k.words.length, k.id).toBeGreaterThanOrEqual(2);
    for (const w of k.words) { expect(w.kanji, k.id).toContain(k.id); expect(w.kana).toMatch(KANA); expect(w.arti).toBeTruthy(); }
    expect(data[k.id]?.length, k.id).toBeGreaterThan(0);
  }
  const kana = strokes('kana');
  for (const c of 'あんアンがパゃッー') expect(kana[c]?.length, c).toBeGreaterThan(0);
});

test('berkas goresan memuat sumber dan lisensinya', () => {
  for (const f of ['kana', 'kanji']) {
    const text = readFileSync(new URL(`../src/data/strokes/${f}.txt`, import.meta.url), 'utf8');
    expect(text).toMatch(/KanjiVG.*Ulrich Apel/); expect(text).toContain('creativecommons.org/licenses/by-sa/3.0');
  }
});

test('soal kanji dan kata selalu punya 4 pilihan berbeda', () => {
  const rng = seeded(7);
  for (const k of allKanji) for (const m of MODES) expect(new Set(kanjiQuestion(k.id, m, rng).options).size, k.id).toBe(4);
  for (const w of quizWords.slice(0, 400)) expect(new Set(wordQuestion(w, quizWords, 'arti', rng).options).size, w.id).toBe(4);
});

test('bacaan ujian orisinal hanya kana, 4 pilihan, dan ada pembahasan', () => {
  for (const p of passages) {
    p.lines.forEach(l => expect(l).not.toMatch(HAN));
    for (const q of p.questions) { expect(new Set(q.options).size, q.q).toBe(4); expect(q.why).toBeTruthy(); [q.q, ...q.options].forEach(t => expect(t).not.toMatch(HAN)); }
    for (const t of [...p.lines, ...p.questions.flatMap(q => [q.q, q.why, ...q.options])]) expect(t).not.toMatch(/[。.]$/);
  }
});

test('paket ujian tetap untuk benih yang sama, dan kanji hanya di bagian kata', () => {
  for (const level of Object.keys(EXAMS)) for (let seed = 0; seed < 40; seed++) {
    const exam = buildExam(level, seed);
    expect(exam).toHaveLength(examSize(level));
    expect(new Set(exam.map(q => q.id)).size).toBe(exam.length);
    for (const q of exam) {
      expect(q.options[q.answer], q.id).toBeTruthy(); expect(q.why, q.id).toBeTruthy();
      if (q.section !== 'kata') expect(q.jp + q.options.join('')).not.toMatch(HAN);
    }
    if (seed === 0) expect(buildExam(level, seed)).toEqual(exam);
  }
});

test('ujian dinilai per bagian, yang salah masuk ulangan, dan waktu tidak melebihi batas', () => {
  const questions = buildExam('n5', 5);
  let p = startExam(freshProgress(), 'n5', 5, 30, 1000);
  questions.forEach((q, i) => { if (i !== 20) p = setAnswer(p, i, q.answer); });
  p = toggleMark(p, 3);
  expect(parseProgress(JSON.parse(JSON.stringify(p))).exam).toEqual(p.exam);
  expect(scoreExam(questions, p.exam.answers)).toEqual([[15, 15], [14, 15], [6, 6]]);
  const done = finishExam(p, questions, 1000 + 99 * 60000);
  expect(done.exam).toBeNull();
  expect(done.exams[0].took).toBe(30 * 60000);
  expect(Object.keys(done.exercises)).toEqual([questions[20].exercise]);
  expect(exerciseById[questions[20].exercise]).toBeTruthy();
  expect(finishExam(done, questions, 5)).toBe(done);
  expect(parseProgress(JSON.parse(JSON.stringify(done))).exams).toHaveLength(1);
});

test('progres lama tanpa kanji dan ujian tetap terbaca, catatan rusak dibuang', () => {
  const old = parseProgress({ v: 1, patterns: {}, exercises: {}, cards: {}, kana: {}, days: {} });
  expect(old).toEqual(freshProgress());
  expect(parseProgress({ v: 1, patterns: {}, exam: { level: 'n1' }, exams: ['x'], games: { a: { best: 'z', plays: 1 } }, saved: { 日: 'x' } })).toEqual(freshProgress());
});

test('hasil terbaik permainan dan simpanan kanji', () => {
  let p = recordGame(freshProgress(), 'kartu:dasar', 14, true);
  p = recordGame(p, 'kartu:dasar', 20, true);
  expect(p.games['kartu:dasar']).toEqual({ best: 14, plays: 2 });
  p = recordGame(recordGame(p, 'kilat:0', 5), 'kilat:0', 9);
  expect(p.games['kilat:0'].best).toBe(9);
  expect(toggleSaved(toggleSaved(p, '日', 1), '日', 2).saved).toEqual({});
});

test('kamus: dua arah, bentuk kamus, kanji, dan contoh', () => {
  const top = (q, f) => searchDictionary(q, f)[0]?.kana;
  for (const q of ['たべます', 'たべる', '食べる']) expect(top(q), q).toBe('たべます');
  expect(searchDictionary('makan').slice(0, 3).map(w => w.kana)).toContain('たべます');
  expect(top('てれび')).toBe('テレビ');
  expect(searchDictionary('')).toEqual([]);
  expect(searchDictionary('(')).toBeInstanceOf(Array);
  expect(searchDictionary('buku', { level: 'n4' }).every(w => w.babs[0] > 25)).toBe(true);
  const plain = k => dictionary.find(w => w.kana === k).plain;
  expect(['いきます', 'のみます', 'おきます', 'きます', 'べんきょうします'].map(plain)).toEqual(['いく', 'のむ', 'おきる', 'くる', 'べんきょうする']);
  for (const e of examplesFor(dictionary.find(w => w.kana === 'たべます'))) expect(e.jp).toMatch(/たべ/);
});

test('catatan disimpan, terbaca kembali, dan bisa dihapus', () => {
  const p = saveNote(freshProgress(), 'n1', { title: ' a ', text: ' isi ', link: 'bab-3' }, 5);
  expect(p.notes.n1).toEqual({ title: 'a', text: 'isi', link: 'bab-3', at: 5 });
  expect(parseProgress(JSON.parse(JSON.stringify(p))).notes).toEqual(p.notes);
  expect(parseProgress({ v: 1, patterns: {}, notes: { x: { text: 1 } } }).notes).toEqual({});
  expect(deleteNote(p, 'n1').notes).toEqual({});
});
