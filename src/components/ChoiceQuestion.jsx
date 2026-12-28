import { useEffect, useRef, useState } from 'react';
import { scramble } from '../domain/round.js';
import { Lines } from './Lines.jsx';

// Satu soal pilihan ganda. Pilihan pertama di options adalah kunci. Beri key baru setiap soal tampil.
export function ChoiceQuestion({ status, heading, face, options, lang, explain, note, onAnswer, onNext, nextLabel = 'Lanjut' }) {
  const [order] = useState(() => scramble(options));
  const [choice, setChoice] = useState(null);
  const next = useRef(null);
  const answered = choice !== null;
  const right = choice === 0;
  useEffect(() => { if (answered) next.current.focus(); }, [answered]);
  return (
    <section className="section">
      <p className="small muted">{status}</p>
      <h2>{heading}</h2>
      {face}
      <div className={`options${lang === 'ja' ? ' four' : ''}`}>
        {order.map(i => (
          <button key={i} type="button" disabled={answered} className={`btn option${answered && i === 0 ? ' right' : answered && i === choice ? ' wrong' : ''}`}
            onClick={() => { setChoice(i); onAnswer(i === 0); }}>
            <span lang={lang === 'ja' ? 'ja' : undefined}>{options[i]}</span>
            {answered && i === 0 && <span className="tag">✓ Benar</span>}
            {answered && i === choice && i !== 0 && <span className="tag">✕ Pilihanmu</span>}
          </button>
        ))}
      </div>
      {answered && (
        <div className={`feedback ${right ? 'ok' : 'no'}`} role="status">
          <h2>{right ? '✓ Benar' : '✕ Belum tepat'}</h2>
          <p><Lines text={explain} /></p>
          {!right && note && <p className="small">{note}</p>}
          <button ref={next} type="button" className="btn primary fit" onClick={() => onNext(right)}>{nextLabel}</button>
        </div>
      )}
    </section>
  );
}
