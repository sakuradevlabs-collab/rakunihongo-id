import { useEffect, useRef, useState } from 'react';
import { Icon } from './Icon.jsx';
import { KanaCells } from './Japanese.jsx';
import { useJapaneseVoice } from './useJapaneseVoice.js';

const isSingleWord = kana => !/[\s～／（、…]/.test(kana);

export function WordCard({ word, side, left, onRate }) {
  const [open, setOpen] = useState(false);
  const speak = useJapaneseVoice();
  const flip = useRef(null);
  const first = useRef(null);
  useEffect(() => { (open ? first : flip).current?.focus({ preventScroll: true }); }, [open]);

  const kana = <KanaCells text={word.kana} />;
  const arti = <p className="card-meaning">{word.arti}</p>;
  return (
    <section className="section">
      <p className="small muted">Sisa {left} kartu.</p>
      <div className="flash">
        {side === 'kana' ? kana : arti}
        {open && <div className="flash-back">{side === 'kana' ? arti : kana}<p className="muted">{word.jenis}, Bab {word.babs.join(', ')}</p></div>}
      </div>
      {speak && isSingleWord(word.kana) && (open || side === 'kana') && (
        <button type="button" className="btn fit" onClick={() => speak(word.kana)}><Icon name="sound" /> Dengarkan suara perangkat</button>
      )}
      {open ? (
        <div className="actions">
          <button ref={first} type="button" className="btn" onClick={() => onRate(false)}>Belum ingat</button>
          <button type="button" className="btn primary" onClick={() => onRate(true)}>Ingat</button>
        </div>
      ) : <button ref={flip} type="button" className="btn primary" onClick={() => setOpen(true)}>Balik kartu</button>}
    </section>
  );
}
