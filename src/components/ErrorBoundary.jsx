import { Component } from 'react';

// Bila satu halaman rusak, menu dan halaman lain tetap bisa dipakai.
export class ErrorBoundary extends Component {
  state = { broken: false };
  static getDerivedStateFromError() { return { broken: true }; }
  componentDidUpdate(prev) { if (this.state.broken && prev.pathname !== this.props.pathname) this.setState({ broken: false }); }
  render() {
    if (!this.state.broken) return this.props.children;
    return (
      <div className="narrow">
        <h1 tabIndex="-1">Halaman ini gagal dibuka</h1>
        <p>Progresmu tetap tersimpan, muat ulang halaman untuk mencoba lagi</p>
        <button type="button" className="btn primary fit" onClick={() => location.reload()}>Muat ulang</button>
      </div>
    );
  }
}
