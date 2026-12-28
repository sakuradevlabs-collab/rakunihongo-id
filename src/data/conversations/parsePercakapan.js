// Format: "=== alamat | judul | judul kana | bab", "konteks:", "peran: シティ=Siti; ...",
// "@ siapa | ucapan | arti | pengecoh | pengecoh | alasan", "! kosakata | penjelasan", "? ..." seperti di parseLatihan.js.
import { cells, lines, parseQuiz } from '../lessons/parseLatihan.js';

export function parsePercakapan(text) {
  const talks = [];
  let talk;
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith('=== ')) {
      const [slug, title, jpTitle, after] = cells(line.slice(4));
      talk = { id: `kaiwa-${slug}`, slug, title, jpTitle, after: Number(after), status: 'PERLU_CEK', lines: [], expressions: [], quiz: [] };
      talks.push(talk);
    } else if (line.startsWith('konteks: ')) talk.context = lines(line.slice(9));
    else if (line.startsWith('peran: ')) talk.roles = Object.fromEntries(line.slice(7).split('; ').map(r => r.split('=')));
    else if (line.startsWith('@ ')) {
      const [who, jp, arti, a, b, why, extra] = cells(line.slice(2));
      if (!why || extra !== undefined || !talk.roles[who]) throw new Error('Ucapan tidak lengkap: ' + line);
      talk.lines.push({ who, jp, arti, wrong: [a, b], why });
    } else if (line.startsWith('! ')) talk.expressions.push(cells(line.slice(2)));
    else if (line.startsWith('? ')) talk.quiz.push({ id: `${talk.id}-c${talk.quiz.length + 1}`, ...parseQuiz(line) });
    else throw new Error('Baris tidak dikenal: ' + line);
  }
  return talks;
}
