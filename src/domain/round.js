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

// Kalimat Jepang boleh menukar urutan frasa selama frasa terakhir tetap di akhir.
// segments = bagian kalimat, tiap bagian berisi frasa, tiap frasa berisi nomor potongan yang urutannya tetap.
export function isAccepted(picked, { chips, segments }) {
  if (!segments) return isOrdered(picked, chips);
  if (picked.length !== chips.length) return false;
  const text = indexes => indexes.map(i => chips[i]).join('|');
  const match = (at, rest, last) => {
    if (!rest.length && !last) return at;
    const options = rest.length ? rest : [last];
    for (const unit of options) {
      if (picked.slice(at, at + unit.length).join('|') !== text(unit)) continue;
      const end = rest.length ? match(at + unit.length, rest.filter(u => u !== unit), last) : at + unit.length;
      if (end !== -1) return end;
    }
    return -1;
  };
  let at = 0;
  for (const units of segments) {
    at = match(at, units.slice(0, -1), units.at(-1));
    if (at === -1) return false;
  }
  return true;
}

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
