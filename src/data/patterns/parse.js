// Format: "=== nomor | judul kana | tema", "## rumus", "arti:", "fungsi:", "jelas:", "catat:", "- kana | Indonesia | bentuk lain".
// " // " memisahkan kalimat yang berurutan.
const lines = s => s?.trim().replaceAll(' // ', '\n');
export function parsePatterns(text) {
  const chapters = [];
  let chapter, pattern;
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith('=== ')) {
      const [no, title, theme] = line.slice(4).split('|').map(s => s.trim());
      chapter = { no: Number(no), title, theme, patterns: [] };
      chapters.push(chapter);
    } else if (line.startsWith('## ')) {
      pattern = { id: `b${chapter.no}p${chapter.patterns.length + 1}`, no: chapter.no, rumus: line.slice(3), arti: '', fungsi: '', jelas: '', catat: '', contoh: [] };
      chapter.patterns.push(pattern);
    } else if (line.startsWith('- ')) {
      const [jp, arti, ubah] = line.slice(2).split('|').map(lines);
      pattern.contoh.push({ jp, arti, ubah });
    } else {
      const m = line.match(/^(arti|fungsi|jelas|catat): (.+)$/);
      if (!m) throw new Error('Baris tidak dikenal: ' + line);
      pattern[m[1]] = lines(m[2]);
    }
  }
  return chapters;
}

// Spasi diabaikan supaya "てください" menemukan "て ください".
const norm = s => s.toLowerCase().replace(/\s+/g, '');
export function searchPatterns(chapters, query) {
  const q = norm(query);
  if (!q) return [];
  return chapters.flatMap(c => c.patterns).filter(p =>
    [p.rumus, p.arti, p.fungsi, p.jelas, p.catat, ...p.contoh.flatMap(c => [c.jp, c.arti, c.ubah || ''])].some(f => norm(f).includes(q)));
}
