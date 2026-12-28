import { expect, test } from 'vitest';
import { parseVocabulary, searchWords } from '../src/data/parseVocabulary.js';
import { chapterNumbers, vocabulary, wordsIn } from '../src/data/vocabulary.js';

test('kosakata mencakup Bab 1 sampai 50', () => {
  expect(chapterNumbers).toEqual(Array.from({ length: 50 }, (_, i) => i + 1));
  for (const b of chapterNumbers) expect(wordsIn(b).length, `Bab ${b}`).toBeGreaterThan(20);
});

test('id kartu unik dan setiap kata hanya sekali dalam satu bab', () => {
  expect(new Set(vocabulary.map(w => w.id)).size).toBe(vocabulary.length);
  for (const b of chapterNumbers) {
    const kana = wordsIn(b).map(w => w.kana);
    expect(kana.filter((k, i) => kana.indexOf(k) !== i), `Bab ${b}`).toEqual([]);
  }
});

test('kata kerja berbentuk masu di kelompok 3 selalu shimasu atau kimasu', () => {
  for (const w of vocabulary) if (w.jenis === 'Kata kerja kelompok 3' && w.kana.endsWith('ます')) expect(w.kana).toMatch(/(し|き)ます$/);
});

test('kata yang sama menjadi satu kartu, arti lain menjadi kartu sendiri', () => {
  const words = parseVocabulary('=== 1\nb: はし=sumpit\n=== 2\nb: はし=sumpit; いぬ=anjing\n=== 3\nb: はし=jembatan');
  expect(words.map(w => [w.id, w.babs])).toEqual([['v-はし', [1, 2]], ['v-いぬ', [2]], ['v-はし-3', [3]]]);
  expect(() => parseVocabulary('=== 1\nz: はし=sumpit')).toThrow();
});

test('pencarian kosakata menerima kana dan arti', () => {
  expect(searchWords(vocabulary, 'たべます').map(w => w.arti)).toContain('makan');
  expect(searchWords(vocabulary, 'Kucing').map(w => w.kana)).toContain('ねこ');
  expect(searchWords(vocabulary, ' ')).toEqual([]);
});
