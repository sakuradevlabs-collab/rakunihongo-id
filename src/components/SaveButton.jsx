import { useProgress } from '../app/ProgressProvider.jsx';
import { toggleSaved } from '../domain/progress.js';

// id: huruf kanji, "w:" + id kata, "p:" + id pola, atau "c:" + id percakapan.
export function SaveButton({ id, what }) {
  const { progress, update } = useProgress();
  const saved = !!progress.saved[id];
  return <button type="button" className="btn fit" aria-pressed={saved} onClick={() => update(old => toggleSaved(old, id, Date.now()))}>{saved ? '✓ Tersimpan, hapus dari simpanan' : `Simpan ${what} ini`}</button>;
}
