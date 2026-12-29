import { expect, test } from 'vitest';
import { listeningTalks, RANGES, sentenceRound, talkQuestions, wordRound } from '../src/data/listening.js';
import { seeded } from '../src/domain/random.js';
import { isJapanese, japaneseVoices, spoken } from '../src/domain/speech.js';

test('partikel は dan へ ditulis sesuai bunyinya untuk mesin suara', () => {
  expect(spoken('これは いくらですか')).toBe('これわ いくらですか');
  expect(spoken('にほんへは いきません')).toBe('にほんえわ いきません');
  expect(spoken('では、また')).toBe('でわ、また');
  expect(spoken('はは は せんせいです')).toBe('はは は せんせいです');
  expect(spoken('ははは せんせいです')).toBe('ははわ せんせいです');
  expect(spoken('へやは ひろいです')).toBe('へやわ ひろいです');
  expect(spoken('はなが さきました')).toBe('はなが さきました');
  expect(spoken('いいえ\nちがいます')).toBe('いいえ。ちがいます');
  expect(spoken('～から きました')).toBe('から きました');
});

test('suara Jepang dikenali di semua cara penulisan kode bahasa', () => {
  expect(['ja-JP', 'ja_JP', 'ja', 'jpn-JPN'].every(isJapanese)).toBe(true);
  expect(['jv-ID', 'id-ID', 'jam'].some(isJapanese)).toBe(false);
  expect(japaneseVoices([{ lang: 'ja-JP', name: 'Haruka' }, { lang: 'id-ID', name: 'Google' }, { lang: 'ja-JP', name: 'Google 日本語' }]).map(v => v.name)).toEqual(['Google 日本語', 'Haruka']);
});

test('setiap pilihan bab menghasilkan 10 soal dengan 4 jawaban berbeda', () => {
  const rng = seeded(3);
  for (const range of RANGES) for (const make of [wordRound, sentenceRound]) {
    const round = make(range, rng);
    expect(round).toHaveLength(10);
    for (const q of round) { expect(q.options[0]).toBe(q.arti); expect(new Set(q.options).size, q.jp).toBe(4); }
  }
});

test('semua percakapan punya soal mendengar', () => {
  expect(listeningTalks).toHaveLength(9);
  expect(listeningTalks.every(t => talkQuestions(t).length >= 2)).toBe(true);
});
