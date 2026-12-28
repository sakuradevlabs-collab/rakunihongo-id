import { Ja } from './Japanese.jsx';
export const Vocab = ({ words }) => (
  <dl className="vocab">{words.map(w => <div key={w.id}><Ja as="dt">{w.kana}</Ja><dd>{w.arti}</dd></div>)}</dl>
);
