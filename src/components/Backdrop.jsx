// Tabel kana ditulis seperti di Jepang: dari atas ke bawah, kolom pertama di kanan.
const KANA = [...'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほ'];

export const Backdrop = () => (
  <div className="backdrop" aria-hidden="true">
    <div className="backdrop-kana" lang="ja">{KANA.map(k => <span key={k}>{k}</span>)}</div>
  </div>
);
