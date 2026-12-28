import { useEffect, useRef, useState } from 'react';
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react';
import { Icon } from './Icon.jsx';
import { KanaCells } from './Japanese.jsx';
import { useJapaneseVoice } from './useJapaneseVoice.js';

const isSingleWord = kana => !/[\s～／（、…]/.test(kana);
const FLICK = 500; // piksel per detik

export function WordCard({ word, side, left, onRate }) {
  const [open, setOpen] = useState(false);
  const speak = useJapaneseVoice();
  const still = useReducedMotion();
  const flip = useRef(null);
  const first = useRef(null);
  const card = useRef(null);
  const rated = useRef(false);
  const last = useRef({ t: 0, velocity: 0 });
  useEffect(() => { (open ? first : flip).current?.focus({ preventScroll: true }); }, [open]);

  const x = useMotionValue(0);
  const rotate = useTransform(x, [-300, 300], [-9, 9]);
  const knowInk = useTransform(x, [20, 120], [0, 1]);
  const forgetInk = useTransform(x, [-120, -20], [1, 0]);

  // Kartu keluar ke kanan untuk "Ingat" dan ke kiri untuk "Belum ingat", lewat tombol maupun geseran.
  const rate = async (known, velocity = 0) => {
    if (rated.current) return;
    rated.current = true;
    if (!still) {
      const box = card.current.getBoundingClientRect();
      const out = known ? window.innerWidth - box.left + 40 : -(box.right + 40);
      await animate(x, x.get() + out, velocity ? { type: 'spring', duration: 0.4, bounce: 0, velocity } : { duration: 0.24, ease: [0.4, 0, 0.8, 0.6] });
    }
    onRate(known);
  };

  const release = (e, info) => {
    const cancelled = e.type === 'pointercancel';
    const rested = performance.now() - last.current.t > 50;
    const velocity = cancelled || rested ? 0 : last.current.velocity;
    const offset = info.offset.x;
    const flickedBack = Math.abs(velocity) > 200 && Math.sign(velocity) !== Math.sign(offset);
    const far = Math.abs(offset) > Math.min(card.current.offsetWidth * 0.4, 180);
    const flicked = Math.abs(velocity) > FLICK && Math.abs(offset) > 12;
    if (!cancelled && !flickedBack && (far || flicked)) rate(offset > 0, velocity);
    else animate(x, 0, still ? { duration: 0.12 } : { type: 'spring', duration: 0.5, bounce: 0.2, velocity });
  };

  const kana = <KanaCells text={word.kana} />;
  const arti = <p className="card-meaning">{word.arti}</p>;
  return (
    <section className="section card-stage">
      <p className="small muted">Sisa {left} kartu.</p>
      <motion.div ref={card} className={`flash${open ? ' open' : ''}`} style={{ x, rotate }}
        drag={open ? 'x' : false} dragMomentum={false}
        onDrag={(e, info) => {
          if (!info.delta.x) return;
          const now = performance.now();
          last.current = { velocity: info.delta.x / Math.max(now - last.current.t, 8) * 1000, t: now };
        }}
        onDragEnd={release}
        onClick={() => { if (!open) setOpen(true); }}>
        <motion.div className="flash-turn" initial={false} animate={{ rotateY: open ? 180 : 0 }} transition={still ? { duration: 0 } : { type: 'spring', duration: 0.55, bounce: 0 }}>
          <div className="flash-face" aria-hidden={open}>{side === 'kana' ? kana : arti}</div>
          <div className="flash-face reverse">
            {open && <>{kana}{arti}<p className="muted">{word.jenis}, Bab {word.babs.join(', ')}</p></>}
          </div>
        </motion.div>
        <motion.span className="verdict know" style={{ opacity: knowInk }} aria-hidden="true">Ingat</motion.span>
        <motion.span className="verdict forget" style={{ opacity: forgetInk }} aria-hidden="true">Belum ingat</motion.span>
      </motion.div>
      {speak && isSingleWord(word.kana) && (open || side === 'kana') && (
        <button type="button" className="btn fit" onClick={() => speak(word.kana)}><Icon name="sound" /> Dengarkan suara perangkat</button>
      )}
      {open ? (
        <>
          <div className="actions">
            <button ref={first} type="button" className="btn" onClick={() => rate(false)}>Belum ingat</button>
            <button type="button" className="btn primary" onClick={() => rate(true)}>Ingat</button>
          </div>
          <p className="small muted">Kartu juga bisa digeser: ke kanan kalau ingat, ke kiri kalau belum.</p>
        </>
      ) : <button ref={flip} type="button" className="btn primary" onClick={() => setOpen(true)}>Balik kartu</button>}
    </section>
  );
}
