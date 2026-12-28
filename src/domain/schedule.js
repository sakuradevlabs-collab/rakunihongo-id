// Ulangan berjarak. Satu catatan = { stage, due, at }; at dipakai nanti untuk memilih data terbaru saat akun disinkronkan.
export const DAY = 86400000;
export const STAGES = [
  { name: 'たね', days: 1 },
  { name: 'め', days: 3 },
  { name: 'つぼみ', days: 7 },
  { name: 'はな', days: 14 },
  { name: 'まんかい', days: 30 },
];
const record = (stage, now) => ({ stage, due: now + STAGES[stage].days * DAY, at: now });

export function enroll(queue, ids, now) {
  const next = { ...queue };
  for (const id of ids) if (!next[id]) next[id] = record(0, now);
  return next;
}

// Benar menaikkan satu tahap hanya jika sudah waktunya, supaya mengulang berkali-kali dalam sehari tidak dihitung hafal.
export function answer(queue, id, correct, now) {
  const item = queue[id];
  if (!item) return { ...queue, [id]: record(correct ? 1 : 0, now) };
  if (correct && item.due > now) return queue;
  const stage = Math.min(STAGES.length - 1, Math.max(0, item.stage + (correct ? 1 : -1)));
  return { ...queue, [id]: record(stage, now) };
}

export const due = (queue, now) =>
  Object.keys(queue).filter(id => queue[id].due <= now).sort((a, b) => queue[a].due - queue[b].due);

export function countByStage(queue) {
  const counts = STAGES.map(() => 0);
  for (const item of Object.values(queue)) counts[item.stage]++;
  return counts;
}

export function daysToNext(queue, now) {
  const times = Object.values(queue).map(i => i.due);
  return times.length ? Math.max(0, Math.ceil((Math.min(...times) - now) / DAY)) : null;
}
