// Kamus dari kosakata Bab 1-50, ditambah penulisan kanji dari daftar kanji belajar dan contoh dari pola kalimat.
import { allKanji, kanjiById } from './kanji/index.js';
import { patternChapters } from './patterns/index.js';
import { tooClose } from './similar.js';
import { vocabulary } from './vocabulary.js';

const toHiragana = s => s.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
const norm = s => toHiragana(s.toLowerCase().normalize('NFKC')).replace(/[\s~～]+/g, '');

const I = 'いきぎしちにびみり', U = 'うくぐすつぬぶむる';
// Bentuk kamus dari bentuk ます. Kosong jika katanya bukan kata kerja berbentuk ます.
export function plainForm({ kana, jenis }) {
  const m = kana.match(/^(.*)ます$/);
  const group = jenis.match(/^Kata kerja kelompok (\d)$/)?.[1];
  if (!m || !group) return '';
  const stem = m[1];
  if (group === '2') return `${stem}る`;
  if (group === '3') return stem.endsWith('し') ? `${stem.slice(0, -1)}する` : stem.endsWith('き') ? `${stem.slice(0, -1)}くる` : '';
  // いらっしゃいます dan sejenisnya berakhir dengan る.
  if (/(いらっしゃい|くださ?い|なさい|おっしゃい|ござい)$/.test(stem)) return stem.endsWith('ござい') ? '' : `${stem.slice(0, -1)}る`;
  const i = I.indexOf(stem.at(-1));
  return i < 0 ? '' : stem.slice(0, -1) + U[i];
}

const written = {};
for (const k of allKanji) for (const w of k.words) (written[w.kana] ??= []).push(w);
// あります biasanya ditulis dengan kana, dan いつか (suatu hari nanti) bukan 五日.
const KANA_ONLY = ['v-あります', 'v-いつか-27'];
const kanjiOf = word => {
  if (KANA_ONLY.includes(word.id)) return '';
  const found = [word.kana, plainForm(word)].filter(Boolean).flatMap(k => written[k] ?? []).find(w => tooClose(w.arti, word.arti));
  return found?.kanji.replace('よう日', '曜日') ?? '';
};
export const dictionary = vocabulary.map(w => {
  const plain = plainForm(w);
  return { ...w, plain, kanji: kanjiOf(w), level: w.babs[0] <= 25 ? 'n5' : 'n4' };
});
export const entryById = Object.fromEntries(dictionary.map(w => [w.id, w]));
export const kanjiIn = entry => [...new Set(entry.kanji)].filter(c => kanjiById[c]);

const index = dictionary.map(w => ({ w, jp: [norm(w.kana), norm(w.plain)].filter(Boolean), arti: w.arti.toLowerCase() }));
export function searchDictionary(query, { level = '', jenis = '' } = {}) {
  const q = norm(query);
  const latin = query.trim().toLowerCase();
  if (!q) return [];
  const whole = new RegExp(`(^|[^\\p{L}])${latin.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^\\p{L}])`, 'u');
  const rank = ({ w, jp, arti }) => {
    if (jp.includes(q) || w.kanji === query.trim() || arti === latin) return 0;
    if (whole.test(arti)) return arti.startsWith(latin) ? 1 : 2;
    if (jp.some(t => t.startsWith(q)) || (w.kanji && w.kanji.includes(query.trim()))) return 3;
    if (jp.some(t => t.includes(q)) || arti.includes(latin)) return 4;
    return -1;
  };
  return index.filter(({ w }) => (!level || w.level === level) && (!jenis || w.jenis === jenis)).map(x => [rank(x), x.w]).filter(([r]) => r >= 0).sort((a, b) => a[0] - b[0]).map(([, w]) => w);
}

const sentences = patternChapters.flatMap(c => c.patterns.flatMap(p => p.contoh.map(e => ({ jp: e.jp, arti: e.id_ ?? e.arti, bab: c.no, pattern: p.id }))));
const PARTICLE = '(?:は|が|を|に|で|と|も|の|へ|や|から|まで|より|です|でした|じゃ|だ|な|か)*';
const kanaCount = {};
for (const w of vocabulary) kanaCount[w.kana] = (kanaCount[w.kana] ?? 0) + 1;
// Contoh dari pola kalimat yang memuat kata ini. Kata yang punya beberapa arti dilewati, supaya contohnya tidak salah arti.
export function examplesFor({ kana, jenis }, max = 3) {
  if (kanaCount[kana] > 1 || kana.length < 2 || !/^[ぁ-ゖァ-ヶー ]+$/.test(kana)) return [];
  const verb = jenis.startsWith('Kata kerja') && kana.endsWith('ます');
  const body = verb ? `${kana.slice(0, -2)}(?:ます|ました|ません|ませんでした|ましょう|たい)(?:か|から|が|です|ですか)*`
    : jenis === 'Kata sifat i' && kana.endsWith('い') ? `${kana.slice(0, -1)}(?:い|く|かった|くて|くない)(?:です|ですか|ですが|ですから)*` : kana + PARTICLE;
  const re = new RegExp(`(?:^|[ 、「])${body}(?=$|[ 、」？?])`);
  return sentences.filter(s => re.test(s.jp)).sort((a, b) => a.jp.length - b.jp.length).slice(0, max);
}
