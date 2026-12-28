import { perkenalan } from './perkenalan.js';
import { wordByKana } from '../vocabulary.js';

export const conversations = [perkenalan].map(c => ({ ...c, vocab: c.expressions.map(([kana]) => wordByKana[kana]) }));
