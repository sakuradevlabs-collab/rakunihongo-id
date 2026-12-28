import { useEffect, useRef, useState } from 'react';
import { isAccepted, isOrdered, scramble } from '../domain/round.js';
import { Lines } from './Lines.jsx';
import { Ja, Marked } from './Japanese.jsx';
import { Vocab } from './Vocab.jsx';

// Satu soal beserta umpan baliknya. Beri key baru setiap soal tampil agar keadaannya mulai dari awal.
export function Exercise({ entry, left, retry, showVocab, onAnswer, onNext }) {
  const { item, type, pattern } = entry;
  const [result, setResult] = useState(null);
  const [swapped, setSwapped] = useState(false);
  const nextButton = useRef(null);
  useEffect(() => { if (result !== null) nextButton.current.focus(); }, [result]);

  const finish = (correct, otherOrder = false) => { setResult(correct); setSwapped(otherOrder); onAnswer(correct); };
  const Body = type === 'quiz' ? Quiz : Arrange;

  return (
    <section className="section">
      <p className="small muted">Sisa {left} soal{retry && ', coba lagi soal ini'}</p>
      <Body item={item} answered={result !== null} onFinish={finish} />
      {result !== null && (
        <div className={`feedback ${result ? 'ok' : 'no'}`} role="status">
          <h2>{result ? '✓ Benar' : '✕ Belum tepat'}</h2>
          {!result && type === 'arrange' && <p>Susunan yang benar: <strong><Marked text={item.answer} particles={pattern.mark} /></strong></p>}
          {result && swapped && <p>Susunanmu juga benar, tetapi urutan yang lebih umum: <strong><Marked text={item.answer} particles={pattern.mark} /></strong></p>}
          <p><Lines text={item.why} /></p>
          {!result && <p className="small">Soal ini akan muncul lagi sampai terjawab benar</p>}
          <button ref={nextButton} type="button" className="btn primary" onClick={() => onNext(result)}>Lanjut</button>
        </div>
      )}
      {showVocab && (
        <details>
          <summary>Lihat kosakata pola ini</summary>
          <Vocab words={pattern.vocab} />
        </details>
      )}
    </section>
  );
}

function Quiz({ item, answered, onFinish }) {
  const [order] = useState(() => scramble(item.options));
  const [choice, setChoice] = useState(null);
  return (
    <>
      <h2><Lines text={item.q} /></h2>
      {item.jp && <Ja as="p" className="sentence">{item.jp}</Ja>}
      <div className="options">
        {order.map(i => {
          const right = answered && i === item.answer;
          const wrong = answered && i === choice && !right;
          return (
            <button key={i} type="button" disabled={answered} className={`btn option${right ? ' right' : wrong ? ' wrong' : ''}`}
              onClick={() => { setChoice(i); onFinish(i === item.answer); }}>
              <span lang={item.lang === 'ja' ? 'ja' : undefined}><Lines text={item.options[i]} /></span>
              {right && <span className="tag">✓ Benar</span>}
              {wrong && <span className="tag">✕ Pilihanmu</span>}
            </button>
          );
        })}
      </div>
    </>
  );
}

function Arrange({ item, answered, onFinish }) {
  const [order] = useState(() => scramble(item.chips));
  const [picked, setPicked] = useState([]);
  const root = useRef(null);
  const focusNext = useRef(null);

  // Tombol yang ditekan berpindah tempat, jadi fokus keyboard dipindahkan ke tombol berikutnya.
  useEffect(() => {
    if (focusNext.current) root.current.querySelector(focusNext.current)?.focus();
    focusNext.current = null;
  }, [picked]);

  const add = i => {
    const rest = order.filter(x => x !== i && !picked.includes(x));
    focusNext.current = rest.length ? `[data-chip="${rest[0]}"]` : '[data-check]';
    setPicked([...picked, i]);
  };
  const remove = i => {
    focusNext.current = `[data-chip="${i}"]`;
    setPicked(picked.filter(x => x !== i));
  };
  const check = () => {
    const words = picked.map(i => item.chips[i]);
    const correct = isAccepted(words, item);
    onFinish(correct, correct && !isOrdered(words, item.chips));
  };
  const chip = (i, placed) => (
    <button key={i} type="button" lang="ja" className="btn chip" data-chip={i} disabled={answered}
      onClick={() => (placed ? remove : add)(i)}>
      {item.chips[i]}{placed && <span className="sr-only" lang="id">, lepas dari kalimat</span>}
    </button>
  );
  return (
    <div className="section" ref={root}>
      <h2>Susun kalimat yang berarti:</h2>
      <p className="sentence"><Lines text={item.meaning} /></p>
      <div className="line" role="group" aria-label="Kalimatmu">{picked.map(i => chip(i, true))}</div>
      {!answered && <div className="bank" role="group" aria-label="Potongan kata">{order.filter(i => !picked.includes(i)).map(i => chip(i, false))}</div>}
      {!answered && (
        <button type="button" className="btn primary" data-check disabled={picked.length !== item.chips.length}
          onClick={check}>Periksa</button>
      )}
    </div>
  );
}
