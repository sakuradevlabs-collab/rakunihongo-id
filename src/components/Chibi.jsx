import { motion } from 'motion/react';
import boyFront from '../assets/chibi/boy-front.webp';
import boyBack from '../assets/chibi/boy-back.webp';
import boySide from '../assets/chibi/boy-side.webp';
import girlFront from '../assets/chibi/girl-front.webp';
import girlBack from '../assets/chibi/girl-back.webp';
import girlSide from '../assets/chibi/girl-side.webp';

const POSES = {
  'boy-front': boyFront, 'boy-back': boyBack, 'boy-side': boySide,
  'girl-front': girlFront, 'girl-back': girlBack, 'girl-side': girlSide,
};

// Karakter penghias. Tidak membawa informasi, jadi disembunyikan dari pembaca layar. Melompat kecil saat disentuh.
export const Chibi = ({ pose, flip = false, delay = 0 }) => (
  <motion.span tabIndex={-1} className="chibi" aria-hidden="true"
    initial={{ y: -16 }} animate={{ y: 0 }}
    transition={{ type: 'spring', duration: 0.55, bounce: 0.2, delay }}
    whileHover={{ y: -8 }} whileTap={{ y: -16, rotate: flip ? 3 : -3 }}>
    <img src={POSES[pose]} alt="" draggable="false" style={flip ? { transform: 'scaleX(-1)' } : undefined} />
  </motion.span>
);

// Berdiri di tepi atas lembar halaman. Hanya di halaman daftar, tidak di pelajaran dan latihan.
const PERCH = [
  [/^\/pelajaran$/, 'boy-front'],
  [/^\/pola/, 'girl-side'],
  [/^\/kosakata/, 'girl-front'],
  [/^\/kanji$/, 'boy-side'],
  [/^\/kamus$/, 'girl-side'],
  [/^\/tersimpan$/, 'girl-front'],
  [/^\/catatan$/, 'boy-side'],
  [/^\/permainan$/, 'girl-front'],
  [/^\/mendengar$/, 'girl-side'],
  [/^\/ujian$/, 'boy-front'],
  [/^\/ulangan$/, 'boy-side'],
  [/^\/hasil$/, 'girl-front'],
  [/^\/pengaturan$/, 'boy-front'],
];
export function Perch({ pathname }) {
  const pose = PERCH.find(([path]) => path.test(pathname))?.[1];
  return pose ? <div className="perch"><Chibi key={pose} pose={pose} /></div> : null;
}
