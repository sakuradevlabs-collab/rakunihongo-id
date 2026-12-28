export const TYPES = {
  1: 'Kata kerja kelompok 1',
  2: 'Kata kerja kelompok 2',
  3: 'Kata kerja kelompok 3',
  n: 'Kata sifat na',
  i: 'Kata sifat i',
  b: 'Kata benda',
  k: 'Kata keterangan dan penghubung',
  l: 'Kata yang menempel pada kata lain',
  u: 'Ungkapan',
};

// Format: "=== bab", lalu "jenis: kana=arti; kana=arti". Kode jenis ada di TYPES.
// Kata dengan kana dan arti yang sama di beberapa bab menjadi satu kartu.
export function parseVocabulary(text) {
  const words = new Map();
  const perKana = {};
  let bab;
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith('=== ')) { bab = Number(line.slice(4)); continue; }
    const m = line.match(/^(\w): (.+)$/);
    if (!m || !TYPES[m[1]]) throw new Error('Baris tidak dikenal: ' + line);
    for (const entry of m[2].split('; ')) {
      const [kana, arti] = entry.split('=');
      if (!kana || !arti) throw new Error(`Kata tidak lengkap di Bab ${bab}: ${entry}`);
      const key = `${kana}=${arti}`;
      const known = words.get(key);
      if (known) { known.babs.push(bab); continue; }
      // Arti kedua dan seterusnya diberi nomor bab supaya tiap kartu punya id sendiri.
      const id = perKana[kana] ? `v-${kana}-${bab}` : `v-${kana}`;
      perKana[kana] = true;
      words.set(key, { id, kana, arti, jenis: TYPES[m[1]], babs: [bab] });
    }
  }
  return [...words.values()];
}

const norm = s => s.toLowerCase().replace(/\s+/g, '');
export function searchWords(words, query) {
  const q = norm(query);
  return q ? words.filter(w => norm(w.kana).includes(q) || norm(w.arti).includes(q)) : [];
}
