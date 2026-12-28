import { Link } from 'react-router';
export const NotFoundPage = () => (
  <>
    <h1 tabIndex="-1">Halaman tidak ditemukan</h1>
    <p>Alamat ini tidak ada, atau materinya belum tersedia.</p>
    <Link className="btn primary fit" to="/">Ke Beranda</Link>
  </>
);
