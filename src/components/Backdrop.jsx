import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router';
import { kanaById } from '../data/kana.js';

// Tabel kana ditulis seperti di Jepang: dari atas ke bawah, kolom pertama di kanan.
const ROWS = 5;
const KANA = [...'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほ'];
// Tinta memudar ke kiri dan ke bawah, dengan tebal tipis yang tidak rata seperti sapuan kuas.
const ink = i => {
  const col = Math.floor(i / ROWS), row = i % ROWS;
  const uneven = [1, 0.7, 0.9, 0.6, 0.8][(i * 3 + col) % ROWS];
  return Math.max(0, (1 - col * 0.17) * (1 - row * 0.16) * uneven).toFixed(2);
};
const CONTROLS = 'a, button, input, select, label, summary, .flash, .sentence, .side';
const BLANK = 'html, body, .shell, main, .narrow, .backdrop';

// Latar menanggapi kursor dan sentuhan: kana di bawahnya terisi tinta dan menampilkan cara bacanya, klik memunculkan riak air.
// Hanya hiasan. Tidak menangkap klik, jadi isi halaman tetap bekerja seperti biasa.
export function Backdrop() {
  const { pathname } = useLocation();
  const root = useRef(null);
  const quiet = pathname.startsWith('/pelajaran/kana'); // cara baca di latar akan membocorkan jawaban soal kana

  useEffect(() => {
    if (quiet) return;
    const layer = root.current;
    const cells = [...layer.querySelectorAll('.backdrop-kana > span')];
    let lit = null;
    let timer;
    const light = cell => {
      if (cell === lit) return;
      lit?.classList.remove('lit');
      cell?.classList.add('lit');
      lit = cell;
    };
    const cellAt = (x, y) => {
      const { right, top, width } = layer.firstElementChild.getBoundingClientRect();
      const size = width / (KANA.length / ROWS);
      const col = Math.floor((right - x) / size), row = Math.floor((y - top) / size);
      return row >= 0 && row < ROWS ? cells[col * ROWS + row] ?? null : null;
    };
    const move = e => {
      if (e.pointerType === 'mouse') light(e.target instanceof Element && e.target.matches(BLANK) ? cellAt(e.clientX, e.clientY) : null);
    };
    const press = e => {
      if (!(e.target instanceof Element) || e.target.closest(CONTROLS)) return;
      const ring = document.createElement('i');
      ring.className = 'ripple';
      ring.style.left = `${e.clientX}px`;
      ring.style.top = `${e.clientY}px`;
      ring.addEventListener('animationend', () => ring.remove());
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) layer.append(ring);
      if (e.pointerType === 'mouse') return;
      light(cellAt(e.clientX, e.clientY));
      clearTimeout(timer);
      timer = setTimeout(() => light(null), 1200);
    };
    const leave = e => { if (e.pointerType === 'mouse') light(null); };
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerdown', press, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', press);
      document.documentElement.removeEventListener('pointerleave', leave);
      clearTimeout(timer);
      light(null);
    };
  }, [quiet]);

  return (
    <div className="backdrop" aria-hidden="true" ref={root}>
      <div className="backdrop-kana">
        {KANA.map((k, i) => <span key={k} style={{ '--ink': ink(i) }}><b lang="ja">{k}</b><small>{kanaById[k].reading}</small></span>)}
      </div>
      <div className="backdrop-wave" />
    </div>
  );
}
