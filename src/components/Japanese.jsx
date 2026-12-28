import { Lines } from './Lines.jsx';
import { markParticles, tokenizeFormula } from '../domain/text.js';

export const Ja = ({ as: Tag = 'span', children, ...rest }) => <Tag lang="ja" {...rest}>{typeof children === 'string' ? <Lines text={children} /> : children}</Tag>;

export const Marked = ({ text, particles, ...rest }) => (
  <Ja {...rest}><Lines text={text} render={line => markParticles(line, particles).map(([t, on], i) => on ? <mark key={i}>{t}</mark> : t)} /></Ja>
);

// Rumus dengan keping berwarna: KB, KS, KK.
export const Formula = ({ text }) => (
  <Ja className="formula">
    {tokenizeFormula(text).map((p, i) => p.kind
      ? <span key={i} className={`piece ${p.kind}`}>{p.text}</span>
      : p.text.split(/(?<=[／＋])/).map((s, j) => <span key={`${i}-${j}`}>{j > 0 && <wbr />}{s}</span>))}
  </Ja>
);

// Kana dalam kotak kertas menulis. Kata tetap dibaca utuh oleh pembaca layar.
export function KanaCells({ text, as: Tag = 'p', ...rest }) {
  return (
    <Tag className="cells" lang="ja" {...rest}>
      <span className="sr-only">{text}</span>
      {text.split(' ').map((word, w) => <span key={w} className="cell-word" aria-hidden="true">{[...word].map((c, i) => <span key={i}>{c}</span>)}</span>)}
    </Tag>
  );
}
