import { Formula, Ja, Marked } from './Japanese.jsx';

const Row = ({ label, children }) => <div><dt>{label}</dt><dd>{children}</dd></div>;

// Template pola kalimat: rumus, arti, fungsi, penjelasan, contoh, catatan.
export function PatternDetails({ pattern: p, explain, examples, marks = [], heading: Heading = 'h3' }) {
  return (
    <dl className="details">
      <Row label="Rumus"><Heading className="formula-line"><Formula text={p.rumus} /></Heading></Row>
      <Row label="Arti">{p.arti}</Row>
      <Row label="Fungsi">{p.fungsi}</Row>
      <Row label="Penjelasan sederhana">{explain.map(t => <p key={t}>{t}</p>)}</Row>
      <Row label="Contoh">
        <ul className="examples">
          {examples.map(e => (
            <li key={e.jp}>
              <Marked text={e.jp} particles={marks} />
              <span className="muted">{e.id_ ?? e.arti}</span>
              {e.ubah && <Ja className="variant">{e.ubah}</Ja>}
            </li>
          ))}
        </ul>
      </Row>
      <Row label="Catatan penggunaan">{p.catat}</Row>
    </dl>
  );
}
