import { useState } from 'react';
import { motion } from 'motion/react';
import { kanaById } from '../data/kana.js';

// Kata sambutan sebagai balok tanah liat. Arahkan kursor atau ketuk satu balok untuk melihat cara bacanya.
export function HeroKana({ text }) {
  const [shown, setShown] = useState(null);
  const letters = [...text];
  return (
    <span className="blocks" lang="ja">
      <span className="sr-only">{text}</span>
      {letters.map((c, i) => (
        <motion.span tabIndex={-1} key={i} className="block" aria-hidden="true"
          initial={{ y: -36, rotate: i % 2 ? 7 : -7 }} animate={{ y: 0, rotate: 0 }}
          transition={{ type: 'spring', duration: 0.7, bounce: 0.35, delay: i * 0.05 }}
          whileHover={{ y: -8, rotate: i % 2 ? 3 : -3, transition: { type: 'spring', duration: 0.35, bounce: 0.3 } }}
          whileTap={{ scale: 0.92 }}
          onHoverStart={() => setShown(i)} onHoverEnd={() => setShown(null)}
          onPointerDown={e => { if (e.pointerType !== 'mouse') setShown(shown === i ? null : i); }}>
          {c}
          {kanaById[c] && <small className={shown === i ? 'on' : ''}>{kanaById[c].reading}</small>}
        </motion.span>
      ))}
    </span>
  );
}
