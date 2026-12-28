// Membuat src/data/strokes/*.txt dari berkas SVG KanjiVG.
// Pakai: node tools/ambil-goresan.mjs <folder berisi 0xxxx.svg dari github.com/KanjiVG/kanjivg/tree/master/kanji>
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const HEADER = `# Data urutan goresan dari KanjiVG, Copyright (C) 2009-2011 Ulrich Apel, http://kanjivg.tagaini.net
# Lisensi: Creative Commons Attribution-ShareAlike 3.0, http://creativecommons.org/licenses/by-sa/3.0/
# Perubahan: hanya jalur goresan dan letak nomornya yang diambil, satu huruf per baris. Berkas ini tetap berlisensi CC BY-SA 3.0.
# Format: huruf|goresan 1@x y|goresan 2@x y, x y = letak nomor, dalam bidang 109 x 109.
`;
const folder = process.argv[2];
const rows = readdirSync(folder).filter(f => /^[0-9a-f]{5}\.svg$/.test(f)).sort().map(f => {
  const svg = readFileSync(join(folder, f), 'utf8');
  const at = Object.fromEntries([...svg.matchAll(/<text transform="matrix\(1 0 0 1 ([\d.-]+) ([\d.-]+)\)">(\d+)</g)].map(m => [m[3], `${m[1]} ${m[2]}`]));
  const paths = [...svg.matchAll(/<path id="kvg:[0-9a-f]+-s(\d+)"[^>]*? d="([MmCcSsLlZzQqHhVvTt0-9.,\s-]+)"/g)];
  if (!paths.length || paths.some(m => !at[m[1]])) throw new Error('Tidak ada goresan: ' + f);
  return [String.fromCodePoint(parseInt(f, 16)), ...paths.sort((a, b) => a[1] - b[1]).map(m => `${m[2].trim()}@${at[m[1]]}`)].join('|');
});
const kana = rows.filter(r => /^[぀-ヿ]/.test(r));
writeFileSync(new URL('../src/data/strokes/kana.txt', import.meta.url), HEADER + kana.join('\n') + '\n');
writeFileSync(new URL('../src/data/strokes/kanji.txt', import.meta.url), HEADER + rows.filter(r => !kana.includes(r)).join('\n') + '\n');
console.log(kana.length, rows.length - kana.length);
