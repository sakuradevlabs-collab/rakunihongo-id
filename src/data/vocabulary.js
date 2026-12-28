// Kosakata Bab 1-50. Pembagian kata per bab mengikuti daftar kata Minna no Nihongo I dan II.
// Arti ditulis sendiri. STATUS: PERLU_CEK.
import text from './vocabulary.txt?raw';
import { parseVocabulary } from './parseVocabulary.js';

export const vocabulary = parseVocabulary(text);
export const wordById = Object.fromEntries(vocabulary.map(w => [w.id, w]));
// Kata yang sama bisa punya beberapa arti. Yang dipakai di sini adalah arti pertama yang diajarkan.
export const wordByKana = {};
for (const w of vocabulary) wordByKana[w.kana] ??= w;
// "はし" = arti pertama, "はし@23" = arti yang diajarkan di Bab 23.
export function wordByRef(ref) {
  const [kana, bab] = ref.split('@');
  const word = bab ? vocabulary.find(w => w.kana === kana && w.babs.includes(Number(bab))) : wordByKana[kana];
  if (!word) throw new Error('Kata tidak ada di daftar kosakata: ' + ref);
  return word;
}
export const chapterNumbers = [...new Set(vocabulary.flatMap(w => w.babs))].sort((a, b) => a - b);
export const wordsIn = bab => vocabulary.filter(w => w.babs.includes(bab));
