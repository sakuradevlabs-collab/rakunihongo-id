// Format soal: "=== bab", "## id pola | kana singkat", "kata: kosakata; kosakata",
// "? pertanyaan | kalimat (boleh kosong) | kunci | pengecoh | pengecoh | pembahasan",
// "+ arti | kalimat | pembahasan". " // " memisahkan baris.
// Pada kalimat "+": spasi = batas frasa yang urutannya boleh ditukar, "_" = spasi yang urutannya tetap,
// "-" = batas potongan kata di dalam satu frasa.
export const lines = s => s.replaceAll(' // ', '\n');
export const cells = s => s.split('|').map(x => lines(x.trim()));
const KANA = /[ぁ-ヿ]/;
const LATIN = /[A-Za-z]/;

// Kunci selalu pilihan pertama, urutannya diacak saat tampil.
export function parseQuiz(line) {
  const [q, jp, a, b, c, why, extra] = cells(line.slice(2));
  if (!why || extra !== undefined) throw new Error('Soal tidak lengkap: ' + line);
  const options = [a, b, c];
  const lang = options.some(o => LATIN.test(o)) || !options.some(o => KANA.test(o)) ? 'id' : 'ja';
  return { q, jp, lang, options, answer: 0, why };
}

export function parseArrange(source) {
  const chips = [];
  const segments = [];
  let units = [];
  const close = () => { if (units.length) segments.push(units); units = []; };
  for (const line of source.split('\n')) {
    for (const phrase of line.split(' ')) {
      const parts = phrase.split(/[_-]/);
      units.push(parts.map((_, i) => chips.length + i));
      chips.push(...parts);
      if (phrase.endsWith('、')) close();
    }
    close();
  }
  return { chips, segments, answer: source.replaceAll('-', '').replaceAll('_', ' ') };
}

export function parseLatihan(text) {
  const patterns = [];
  let pattern;
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    if (!line || line.startsWith('=== ')) continue;
    if (line.startsWith('## ')) {
      const [id, cell] = cells(line.slice(3));
      pattern = { id, cell, vocab: [], quiz: [], arrange: [] };
      patterns.push(pattern);
    } else if (line.startsWith('kata: ')) {
      pattern.vocab = line.slice(6).split('; ');
    } else if (line.startsWith('? ')) {
      pattern.quiz.push({ id: `${pattern.id}-c${pattern.quiz.length + 1}`, ...parseQuiz(line) });
    } else if (line.startsWith('+ ')) {
      const [meaning, source, why, extra] = cells(line.slice(2));
      if (!why || extra !== undefined) throw new Error('Latihan tidak lengkap: ' + line);
      pattern.arrange.push({ id: `${pattern.id}-a${pattern.arrange.length + 1}`, meaning, why, ...parseArrange(source) });
    } else throw new Error('Baris tidak dikenal: ' + line);
  }
  return patterns;
}
