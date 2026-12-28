import { Ja } from './Japanese.jsx';

// Judul halaman: bahasa Indonesia dengan Inter, padanan Jepang dengan Shippori Mincho.
export const PageTitle = ({ children, jp }) => (
  <div className="page-title">
    <h1 tabIndex="-1">{children}</h1>
    <Ja aria-hidden="true">{jp}</Ja>
  </div>
);
