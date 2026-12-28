import { expect, test } from 'vitest';
import { kanaById, kanaQuestion, scripts } from '../src/data/kana.js';
import { conversations } from '../src/data/conversations/index.js';
import { shuffle } from '../src/domain/round.js';
import { vocabulary, wordByKana } from '../src/data/vocabulary.js';

const chars = s => s.match(/.[ゃゅょャュョァィェォ]?/g);

test('jumlah kana lengkap: 46 dasar, 25 bertanda, 33 gabungan', () => {
  for (const s of Object.values(scripts)) {
    const n = s.groups.filter(g => g.id !== 'khusus').map(g => g.items.length);
    expect(n.reduce((a, b) => a + b)).toBe(46 + 25 + 33);
  }
  expect(kanaById['シ'].reading).toBe('shi');
  expect(kanaById['ツ'].hiragana).toBe('つ');
});

test('kata contoh terdaftar dan hanya memakai kana yang sudah dipelajari', () => {
  for (const s of Object.values(scripts)) {
    const known = new Set(['ー']);
    for (const g of s.groups) {
      g.items.forEach(i => known.add(i.id));
      for (const w of g.words) {
        expect(wordByKana[w], w).toBeTruthy();
        if (g.id !== 'khusus') for (const c of chars(w)) expect(known.has(c), `${g.id} ${w} ${c}`).toBe(true);
      }
    }
  }
});

test('kosakata tidak ganda', () => expect(new Set(vocabulary.map(w => w.kana)).size).toBe(vocabulary.length));

test('setiap soal kana punya satu kunci dan pilihan yang berbeda', () => {
  for (const id of Object.keys(kanaById)) for (const mode of ['baca', 'pilih']) for (let k = 0; k < 5; k++) {
    const q = kanaQuestion(id, mode, shuffle);
    expect(new Set(q.options).size, id).toBe(q.options.length);
    expect(q.options.length, id).toBeGreaterThanOrEqual(3);
    if (q.mode === 'pilih') expect(q.options.filter(o => kanaById[o].reading === kanaById[id].reading), id).toEqual([id]);
  }
});

test('percakapan hanya kana, 5 soal, dan ungkapannya terdaftar', () => {
  for (const c of conversations) {
    expect(c.quiz).toHaveLength(5);
    expect(c.vocab.every(Boolean)).toBe(true);
    for (const l of c.lines) {
      expect(new Set([l.jp, ...l.wrong]).size).toBe(3);
      for (const t of [l.jp, ...l.wrong]) expect(t).not.toMatch(/[A-Za-z\u4e00-\u9fff]/);
    }
  }
});
