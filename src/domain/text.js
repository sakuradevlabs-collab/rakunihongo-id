// Potong kalimat menjadi [teks, ditandai]: partikel hanya ditandai di ujung kata.
export function markParticles(sentence, particles) {
  const parts = [];
  let plain = '';
  for (const piece of sentence.split(/( |(?<=、))/)) {
    const [, word, tail] = piece.match(/^(.*?)([。、]*)$/s);
    const hit = particles.find(p => word.length > p.length && word.endsWith(p));
    if (!hit) { plain += piece; continue; }
    parts.push([plain + word.slice(0, -hit.length), false], [hit, true]);
    plain = tail;
  }
  if (plain) parts.push([plain, false]);
  return parts;
}

// Pecah rumus menjadi keping KB / KS / KK dan teks biasa.
const CHIP = /K[BSK]\d?(?:-(?:i|na))?(?:\([^)]*\))?(?:-(?:ませんでした|ました|ません|ます|なかった|ない|て|た))?/g;
export function tokenizeFormula(rumus) {
  const out = [];
  let last = 0;
  for (const m of rumus.matchAll(CHIP)) {
    if (m.index > last) out.push({ kind: '', text: rumus.slice(last, m.index) });
    out.push({ kind: m[0].slice(0, 2).toLowerCase(), text: m[0] });
    last = m.index + m[0].length;
  }
  if (last < rumus.length) out.push({ kind: '', text: rumus.slice(last) });
  return out;
}
