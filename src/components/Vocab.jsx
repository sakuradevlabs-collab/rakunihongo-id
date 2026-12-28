import { Ja } from './Japanese.jsx';
export const Vocab = ({ words, showChapter = false }) => (
  <dl className="vocab">{words.map(w => (
    <div key={w.id}><Ja as="dt">{w.kana}</Ja><dd>{w.arti}{showChapter && <span className="small"> (Bab {w.babs.join(', ')})</span>}</dd></div>
  ))}</dl>
);
