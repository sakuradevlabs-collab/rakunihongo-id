// Daftar kanji untuk belajar, bukan daftar resmi JLPT. Format kanji.txt:
// "=== N5 | kelompok", lalu "kanji | arti | onyomi | kunyomi | kata=bacaan=arti; ...". Huruf di dalam （） adalah okurigana.
// Pengelompokan N5 dan N4 mengikuti daftar tidak resmi Jonathan Waller (tanos.co.uk) lewat KANJIDIC. Arti ditulis sendiri. STATUS: PERLU_CEK.
import text from './kanji.txt?raw';
import { shuffle } from '../../domain/round.js';
import { pickDistinct } from '../similar.js';

export function parseKanji(source) {
  const groups = [];
  for (const line of source.split('\n').filter(Boolean)) {
    const head = line.match(/^=== N([54]) \| (.+)$/);
    if (head) { groups.push({ level: `n${head[1]}`, name: head[2], items: [] }); continue; }
    const [id, arti, on, kun, words] = line.split(' | ');
    if (!words) throw new Error('Baris kanji tidak lengkap: ' + line);
    groups.at(-1).items.push({
      id, arti, on: on === '-' ? '' : on, kun: kun === '-' ? '' : kun,
      words: words.split('; ').map(w => { const [kanji, kana, arti] = w.split('='); return { kanji, kana, arti }; }),
    });
  }
  return groups;
}

const groups = parseKanji(text);
export const levels = ['n5', 'n4'].map(id => {
  const own = groups.filter(g => g.level === id).map((g, i) => ({ ...g, no: i + 1 }));
  return { id, name: id.toUpperCase(), groups: own, items: own.flatMap(g => g.items) };
});
export const levelById = Object.fromEntries(levels.map(l => [l.id, l]));
export const allKanji = levels.flatMap(l => l.items);
export const kanjiById = Object.fromEntries(levels.flatMap(l => l.groups.flatMap(g => g.items.map(i => [i.id, { ...i, level: l.id, group: g }]))));

export const MODES = ['arti', 'baca'];
export const parseKanjiKey = key => { const [id, mode] = key.split(':'); return kanjiById[id] && MODES.includes(mode) ? { id, mode } : null; };

const tail = word => word.match(/[ぁ-ん]*$/)[0];
// mode: 'arti' (kanji ke arti) atau 'baca' (kata ke bacaan). Pilihan pertama adalah kunci.
export function kanjiQuestion(id, mode, rng) {
  const item = kanjiById[id];
  const items = levelById[item.level].items;
  if (mode === 'arti') {
    const pool = [...shuffle(item.group.items, rng), ...shuffle(items, rng)];
    return { id, mode, options: pickDistinct(item, pool, 3, { text: k => k.arti, face: k => k.id }).map(k => k.arti) };
  }
  // Kata dengan akhiran kana yang sama dipilih lebih dulu, supaya jawabannya tidak terlihat dari okurigana.
  const word = item.words[Math.floor((rng ?? Math.random)() * Math.min(2, item.words.length))];
  const others = shuffle(items.flatMap(k => k.words), rng).filter(w => w.kana !== word.kana && !w.kanji.includes(word.kanji) && w.kanji !== word.kanji);
  const end = tail(word.kanji);
  const score = w => {
    const t = tail(w.kanji);
    return (t === end ? 0 : t.slice(-1) === end.slice(-1) ? 2 : 4) + Math.min(1, Math.abs(w.kana.length - word.kana.length));
  };
  others.sort((a, b) => score(a) - score(b));
  const options = [];
  for (const w of others) if (options.length < 3 && !options.includes(w.kana)) options.push(w.kana);
  return { id, mode, word, options: [word.kana, ...options] };
}
