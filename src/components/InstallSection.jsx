import { useSyncExternalStore } from 'react';
import { installStore } from '../services/install.js';
import { Lines } from './Lines.jsx';

export function InstallSection() {
  const { installed, canPrompt } = useSyncExternalStore(installStore.subscribe, installStore.get);
  return (
    <section className="section" id="pasang">
      <h2>Pasang di HP atau laptop</h2>
      {installed ? <p>RAKUNIHONGO.ID sudah terpasang di perangkat ini</p> : (
        <>
          <p><Lines text={'Situs ini bisa dipasang seperti aplikasi, tanpa toko aplikasi\nSetelah terpasang, materinya tetap bisa dibuka tanpa internet'} /></p>
          {import.meta.env.VITE_PREVIEW && <p className="note">Pemasangan baru bisa dilakukan dari situs yang diterbitkan, bukan dari pratinjau ini</p>}
          {canPrompt ? <button type="button" className="btn primary fit" onClick={installStore.ask}>Pasang aplikasi</button> : (
            <dl className="details stacked">
              <div><dt>HP Android</dt><dd><Lines text={'Buka situs ini di Chrome, lalu tekan menu titik tiga\nPilih Tambahkan ke layar utama atau Instal aplikasi'} /></dd></div>
              <div><dt>Laptop</dt><dd><Lines text={'Buka situs ini di Chrome atau Edge\nKlik ikon pasang di ujung kanan kolom alamat'} /></dd></div>
              <div><dt>iPhone dan iPad</dt><dd><Lines text={'Buka situs ini di Safari, tekan tombol Bagikan, lalu pilih Tambah ke Layar Utama\nNyalakan Buka sebagai App Web bila pilihannya muncul, lalu tekan Tambah\nPasang sebelum mulai belajar, karena progres di Safari tidak ikut pindah ke aplikasi'} /></dd></div>
            </dl>
          )}
        </>
      )}
    </section>
  );
}
