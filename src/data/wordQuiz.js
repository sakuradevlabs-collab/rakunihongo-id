import { shuffle } from '../domain/round.js';
import { pickDistinct } from './similar.js';
import { vocabulary } from './vocabulary.js';

// Hanya kata yang berdiri sendiri dan hanya berisi kana. Potongan seperti "～から" tidak dijadikan soal.
export const quizWords = vocabulary.filter(w => /^[ぁ-ゖァ-ヶー ]+$/.test(w.kana) && !/[～…]/.test(w.arti));
export const quizWordsIn = (from, to) => quizWords.filter(w => w.babs[0] >= from && w.babs[0] <= to);

// mode: 'arti' (kana ke arti) atau 'kana' (arti ke kana). Pilihan pertama adalah kunci.
export function wordQuestion(word, pool, mode, rng) {
  const mixed = shuffle(pool, rng);
  const same = mixed.filter(w => w.jenis === word.jenis);
  const options = pickDistinct(word, [...same, ...mixed], 3, { text: w => w.arti, face: w => w.kana });
  return { word, mode, options: options.map(w => mode === 'arti' ? w.arti : w.kana) };
}
