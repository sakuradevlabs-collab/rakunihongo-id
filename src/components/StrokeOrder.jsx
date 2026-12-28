import { useEffect, useState } from 'react';
import { loadStrokes, strokeKind } from '../data/strokes/index.js';

const PACE = 750;

// Urutan goresan satu huruf: diputar otomatis atau maju satu per satu. shown = jumlah goresan yang sudah tampak.
export function StrokeOrder({ char }) {
  const [state, setState] = useState({ status: 'memuat' });
  const [shown, setShown] = useState(null);
  const [playing, setPlaying] = useState(false);
  const kind = strokeKind(char);

  useEffect(() => {
    let active = true;
    loadStrokes(kind).then(data => active && setState({ status: 'siap', data }), () => active && setState({ status: 'gagal' }));
    return () => { active = false; };
  }, [kind]);
  useEffect(() => { setShown(null); setPlaying(false); }, [char]);

  const paths = state.data?.[char];
  const total = paths?.length ?? 0;
  const count = shown ?? total;
  useEffect(() => {
    if (!playing) return;
    if (count >= total) { setPlaying(false); return; }
    const timer = setTimeout(() => setShown(count + 1), count === 0 ? 150 : PACE);
    return () => clearTimeout(timer);
  }, [playing, count, total]);

  if (state.status === 'gagal') return <p className="note">Urutan goresan gagal dimuat, coba buka lagi halaman ini saat tersambung ke internet</p>;
  if (state.status === 'siap' && !paths) return null;
  return (
    <div className="strokes">
      <svg viewBox="0 0 109 109" role="img" aria-label={`Urutan goresan ${char}, ${total} goresan`}>
        <path className="stroke-guide" d="M54.5 4v101M4 54.5h101" />
        {paths?.map(({ d }, i) => <path key={`g${i}`} className="stroke-ghost" d={d} />)}
        {paths?.slice(0, count).map(({ d }, i) => (
          <path key={`${char}${i}`} pathLength="100" className={`stroke${shown !== null && i === count - 1 ? ' now' : ''}`} d={d} />
        ))}
        {paths?.slice(0, count).map(({ x, y }, i) => <text key={`n${i}`} className="stroke-no" x={x} y={y}>{i + 1}</text>)}
      </svg>
      <div className="stroke-side">
        <p role="status">{paths ? shown === null ? `${total} goresan` : `Goresan ${count} dari ${total}` : 'Memuat goresan…'}</p>
        <div className="actions">
          <button type="button" className="btn primary" disabled={!paths} onClick={() => { setShown(0); setPlaying(true); }}>Putar urutan</button>
          <button type="button" className="btn" disabled={!paths || count === 0 || shown === null} onClick={() => { setPlaying(false); setShown(count - 1); }}>Mundur</button>
          <button type="button" className="btn" disabled={!paths || (shown !== null && count >= total)} onClick={() => { setPlaying(false); setShown(shown === null ? 1 : count + 1); }}>{shown === null ? 'Satu per satu' : 'Maju'}</button>
        </div>
      </div>
    </div>
  );
}

// Beberapa huruf dengan tombol pilih.
export function StrokePicker({ chars }) {
  const [char, setChar] = useState(chars[0]);
  const active = chars.includes(char) ? char : chars[0];
  return (
    <>
      <div className="groups" role="group" aria-label="Pilih huruf">
        {chars.map(c => <button key={c} type="button" lang="ja" className="btn" aria-pressed={c === active} onClick={() => setChar(c)}>{c}</button>)}
      </div>
      <StrokeOrder char={active} />
      <StrokeCredit />
    </>
  );
}

export const StrokeCredit = () => (
  <p className="small muted">Data goresan: <a href="https://kanjivg.tagaini.net" target="_blank" rel="noreferrer">KanjiVG</a> © Ulrich Apel, lisensi <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noreferrer">CC BY-SA 3.0</a></p>
);
