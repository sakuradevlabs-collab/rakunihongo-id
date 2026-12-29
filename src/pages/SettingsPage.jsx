import { useRef, useState } from 'react';
import { useProgress } from '../app/ProgressProvider.jsx';
import { useTheme } from '../app/ThemeProvider.jsx';
import { dayKey, freshProgress, parseProgress } from '../domain/progress.js';
import { PageTitle } from '../components/PageTitle.jsx';
import { Choices } from '../components/Choices.jsx';
import { InstallSection } from '../components/InstallSection.jsx';
import { Lines } from '../components/Lines.jsx';

export function SettingsPage() {
  const { progress, update } = useProgress();
  const { choice, setChoice } = useTheme();
  const [pending, setPending] = useState(null); // { value, question, done } menunggu konfirmasi
  const [message, setMessage] = useState('');
  const file = useRef(null);

  const download = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(progress)], { type: 'application/json' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: `progres-rakunihongo-${dayKey(Date.now())}.json` });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage('File progres dibuat\nSimpan file itu untuk dipindahkan ke perangkat lain');
  };
  const read = async e => {
    const chosen = e.target.files[0];
    e.target.value = '';
    if (!chosen) return;
    let value = null;
    try { value = parseProgress(JSON.parse(await chosen.text())); } catch { /* bukan JSON */ }
    if (!value) return setMessage('File ini bukan file progres RAKUNIHONGO.ID\nPilih file .json yang dibuat dari halaman ini');
    setMessage('');
    setPending({ value, question: 'Progres di browser ini akan diganti dengan isi file\nLanjutkan?', yes: 'Ganti progres', done: 'Progres dari file sudah dipakai' });
  };
  const confirm = () => { update(() => pending.value); setMessage(pending.done); setPending(null); };

  return (
    <div className="narrow">
      <PageTitle jp="せってい">Pengaturan</PageTitle>
      <Choices legend="Tema" name="theme" value={choice} onChange={setChoice} options={[['auto', 'Ikuti perangkat'], ['light', 'Terang'], ['dark', 'Gelap']]} />
      <InstallSection />
      <section className="section">
        <h2>Progres belajar</h2>
        <p><Lines text={'Progres hanya tersimpan di browser ini\nProgres hilang jika data browser dihapus, dan tidak muncul di perangkat lain\nPakai file progres untuk memindahkannya'} /></p>
        {import.meta.env.VITE_PREVIEW && <p className="note"><Lines text={'Tombol unduh tidak ditampilkan di pratinjau ini karena unduhan diblokir di sini\nTombolnya ada di situs yang diterbitkan'} /></p>}
        <div className="actions">
          {!import.meta.env.VITE_PREVIEW && <button type="button" className="btn" onClick={download}>Unduh file progres</button>}
          <button type="button" className="btn" onClick={() => file.current.click()}>Pakai file progres</button>
          <button type="button" className="btn danger" onClick={() => { setMessage(''); setPending({ value: freshProgress(), question: 'Semua progres di browser ini akan dihapus dan tidak bisa dikembalikan\nLanjutkan?', yes: 'Hapus progres', done: 'Progres sudah dihapus' }); }}>Hapus progres</button>
        </div>
        <input ref={file} type="file" accept="application/json,.json" hidden onChange={read} aria-label="File progres" />
        {pending && (
          <div className="feedback no" role="alertdialog" aria-label="Konfirmasi">
            <p><Lines text={pending.question} /></p>
            <div className="actions">
              <button type="button" className="btn danger" onClick={confirm}>{pending.yes}</button>
              <button type="button" className="btn" autoFocus onClick={() => setPending(null)}>Batal</button>
            </div>
          </div>
        )}
        <p role="status"><Lines text={message} /></p>
      </section>
    </div>
  );
}
