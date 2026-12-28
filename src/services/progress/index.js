// Satu-satunya tempat yang menentukan di mana progres disimpan.
// Saat akun ditambahkan, buat repository lain dengan bentuk yang sama:
//   load(): Promise<progress>, save(progress): Promise<void>, subscribe(onChange): unsubscribe
import { createLocalRepository } from './localRepository.js';

const blocked = { getItem: () => null, setItem: () => { throw new Error('Penyimpanan browser diblokir'); } };
function browserStore() {
  try { return window.localStorage ?? blocked; } catch { return blocked; }
}
export const progressRepository = createLocalRepository(browserStore());
