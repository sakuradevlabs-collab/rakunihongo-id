// STATUS: PERLU_CEK, belum diperiksa guru bahasa Jepang.
import a from './bab-a.txt?raw';
import b from './bab-b.txt?raw';
import c from './bab-c.txt?raw';
import d from './bab-d.txt?raw';
import e from './bab-e.txt?raw';
import { parsePatterns } from './parse.js';

export const patternChapters = parsePatterns([a, b, c, d, e].join('\n'));
export const patternById = Object.fromEntries(patternChapters.flatMap(ch => ch.patterns).map(p => [p.id, p]));
