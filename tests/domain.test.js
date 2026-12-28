import { expect, test } from 'vitest';
import { answer, DAY, daysToNext, due, enroll } from '../src/domain/schedule.js';
import { current, firstTryCorrect, isAccepted, isDone, isOrdered, scramble, startRound, submit } from '../src/domain/round.js';
import { parseArrange } from '../src/data/lessons/parseLatihan.js';
import { countAnswer, dayKey, freshProgress, nextPattern, parseProgress, patternStatus, resumeStep, setStep } from '../src/domain/progress.js';
import { markParticles, tokenizeFormula } from '../src/domain/text.js';
import { createLocalRepository } from '../src/services/progress/localRepository.js';

test('soal baru muncul besok, benar naik tahap, salah turun', () => {
  let q = enroll({}, ['a'], 0);
  expect(due(q, DAY - 1)).toEqual([]);
  expect(due(q, DAY)).toEqual(['a']);
  q = answer(q, 'a', true, DAY);
  expect(q.a).toEqual({ stage: 1, due: 4 * DAY, at: DAY });
  expect(daysToNext(q, DAY)).toBe(3);
  expect(answer(q, 'a', false, 4 * DAY).a.stage).toBe(0);
});

test('mengulang sebelum waktunya tidak menaikkan tahap, tetapi lupa tetap dicatat', () => {
  const q = answer({}, 'a', true, 0);
  expect(answer(q, 'a', true, 10)).toBe(q);
  expect(answer(q, 'a', false, 10).a.stage).toBe(0);
});

test('mendaftar ulang tidak mengubah jadwal lama', () => {
  const q = answer({}, 'a', true, 0);
  expect(enroll(q, ['a'], 5 * DAY).a).toEqual(q.a);
});

test('soal salah kembali di akhir dan nilai memakai percobaan pertama', () => {
  let r = submit(startRound(['a', 'b']), false);
  expect(current(r)).toBe('b');
  r = submit(submit(r, true), true);
  expect(isDone(r)).toBe(true);
  expect(firstTryCorrect(r)).toBe(1);
});

test('potongan kata tidak pernah tampil sudah tersusun', () => {
  const chips = ['わたし', 'の', 'にほんご', 'の', 'ほん'];
  for (let i = 0; i < 500; i++) expect(isOrdered(scramble(chips).map(k => chips[k]), chips)).toBe(false);
});

test('langkah pelajaran dilanjutkan dan pola selesai tetap selesai', () => {
  let p = setStep(freshProgress(), 'x', 'susun', 1);
  expect(resumeStep(p, 'x')).toBe('susun');
  p = setStep(setStep(p, 'x', 'rangkum', 2), 'x', 'pola', 3);
  expect(patternStatus(p, 'x')).toBe('selesai');
  expect(nextPattern(p, ['x', 'y'])).toBe('y');
});

test('jawaban dihitung per tanggal perangkat', () => {
  const now = new Date(2026, 11, 28, 23, 59).getTime();
  expect(dayKey(now)).toBe('2026-12-28');
  expect(countAnswer(countAnswer(freshProgress(), now), now).days).toEqual({ '2026-12-28': 2 });
});

test('data asing ditolak dan catatan rusak dibuang', () => {
  for (const bad of [null, [], 'x', {}, { v: 2, patterns: {} }]) expect(parseProgress(bad)).toBeNull();
  const ok = { stage: 0, due: 1, at: 0 };
  expect(parseProgress({ v: 1, patterns: { a: { step: 'aneh', done: true } }, exercises: { ok, bad: { stage: 9, due: 1, at: 0 } } }))
    .toEqual({ ...freshProgress(), exercises: { ok } });
});

function memoryStore(initial = {}) {
  const data = { ...initial };
  return { data, getItem: k => data[k] ?? null, setItem: (k, v) => { data[k] = v; } };
}

test('progres tersimpan dan terbaca kembali', async () => {
  const store = memoryStore();
  const progress = setStep(freshProgress(), 'x', 'paham', 1);
  await createLocalRepository(store).save(progress);
  expect(await createLocalRepository(store).load()).toEqual(progress);
});

test('data rusak disalin dulu sebelum mulai baru', async () => {
  const store = memoryStore({ 'raku-progress-v1': '{rusak' });
  expect(await createLocalRepository(store).load()).toEqual(freshProgress());
  expect(store.data['raku-progress-v1-rusak']).toBe('{rusak');
});

test('penyimpanan yang diblokir dilaporkan lewat save', async () => {
  const fail = () => { throw new Error('blok'); };
  const repo = createLocalRepository({ getItem: fail, setItem: fail });
  expect(await repo.load()).toEqual(freshProgress());
  await expect(repo.save(freshProgress())).rejects.toThrow('blok');
});

test('partikel ditandai dan rumus dipecah', () => {
  expect(markParticles('わたしは はい。', ['は'])).toEqual([['わたし', false], ['は', true], [' はい。', false]]);
  expect(tokenizeFormula('KB1 は KS-na です').filter(t => t.kind).map(t => t.text)).toEqual(['KB1', 'KS-na']);
});

test('susun kalimat menerima urutan frasa lain yang tetap benar', () => {
  const item = parseArrange('わたし-は あした とうきょう-へ いきます');
  expect(item.answer).toBe('わたしは あした とうきょうへ いきます');
  const ok = s => isAccepted(s.split(' '), item);
  expect(ok('わたし は あした とうきょう へ いきます')).toBe(true);
  expect(ok('あした わたし は とうきょう へ いきます')).toBe(true);
  expect(ok('とうきょう へ あした わたし は いきます')).toBe(true);
  expect(ok('いきます わたし は あした とうきょう へ')).toBe(false);
  expect(ok('わたし へ あした とうきょう は いきます')).toBe(false);
});

test('urutan antarbagian kalimat dan frasa bertanda _ tidak bisa ditukar', () => {
  const item = parseArrange('あめ-が ふったら、 タクシー-で いって_ください');
  const ok = s => isAccepted(s.split(' '), item);
  expect(ok('あめ が ふったら、 タクシー で いって ください')).toBe(true);
  expect(ok('タクシー で あめ が ふったら、 いって ください')).toBe(false);
  expect(ok('あめ が ふったら、 いって タクシー で ください')).toBe(false);
});
