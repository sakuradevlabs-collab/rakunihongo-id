// Tulisan di situs tidak memakai titik di akhir kalimat. Kalimat yang berurutan dipisah "\n" dan tampil di barisnya sendiri.
export function Lines({ text, render = line => line }) {
  const lines = text.split('\n');
  return lines.length === 1 ? render(text) : lines.map((line, i) => <span key={i} className="one-line">{render(line)}</span>);
}
