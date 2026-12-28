import { Link } from 'react-router';
import { Chibi } from '../components/Chibi.jsx';
export const NotFoundPage = () => (
  <>
    <Chibi pose="boy-back" />
    <h1 tabIndex="-1">Halaman tidak ditemukan</h1>
    <p>Alamat ini tidak ada, atau materinya belum tersedia</p>
    <Link className="btn primary fit" to="/">Ke Beranda</Link>
  </>
);
