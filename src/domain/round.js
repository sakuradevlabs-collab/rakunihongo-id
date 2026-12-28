// Satu putaran latihan: yang salah pindah ke belakang sampai terjawab benar.
export const startRound = ids => ({ pending: [...ids], first: {} });
export const current = r => r.pending[0];
export const isDone = r => r.pending.length === 0;
export const isFirstTry = r => !(current(r) in r.first);
export function submit(r, correct) {
  const [id, ...rest] = r.pending;
  return {
    pending: correct ? rest : [...rest, id],
    first: id in r.first ? r.first : { ...r.first, [id]: correct },
  };
}
export const firstTryCorrect = r => Object.values(r.first).filter(Boolean).length;

export const isOrdered = (picked, chips) => picked.length === chips.length && picked.every((c, i) => c === chips[i]);

export function shuffle(items, rng = Math.random) {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// Urutan tampil potongan kata. Tidak pernah tampil sudah tersusun benar.
export function scramble(chips, rng) {
  const order = shuffle(chips.map((_, i) => i), rng);
  for (let k = 0; k < order.length && isOrdered(order.map(i => chips[i]), chips); k++) order.push(order.shift());
  return order;
}
