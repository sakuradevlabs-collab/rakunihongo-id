import { perkenalan } from './perkenalan.js';
import text from './percakapan.txt?raw';
import { parsePercakapan } from './parsePercakapan.js';
import { wordByRef } from '../vocabulary.js';

// after = bab yang sebaiknya selesai dulu, karena polanya dipakai di dialog.
export const conversations = [{ ...perkenalan, after: 1 }, ...parsePercakapan(text)].map(c => ({
  ...c,
  vocab: c.expressions.map(([ref]) => wordByRef(ref)),
  expressions: c.expressions.map(([ref, note]) => [wordByRef(ref).kana, note]),
}));
