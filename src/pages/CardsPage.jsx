import { useEffect, useRef, useState } from 'react';
import { useProgress } from '../app/ProgressProvider.jsx';
import { Icon } from '../components/Icon.jsx';
import { KanaCells } from '../components/Japanese.jsx';
import { Stages } from '../components/Stages.jsx';
import { useJapaneseVoice } from '../components/useJapaneseVoice.js';
import { vocabulary, wordById } from '../data/vocabulary.js';
import { countAnswer } from '../domain/progress.js';
import { current, firstTryCorrect, isDone, isFirstTry, shuffle, startRound, submit } from '../domain/round.js';
import { answer, due } from '../domain/schedule.js';

export function CardsPage() {
  const { progress, update } = useProgress();
  const [source, setSource] = useState('1');
  const [deck, setDeck] = useState('semua');
  const [side, setSide] = useState('kana');
  const [round, setRound] = useState(null);

  const words = vocabulary.filter(w => String(w.bab) === source);
  const inSource = id => wordById[id] && String(wordById[id].bab) === source;
  const decks = {
    semua: { label: 'Semua kata', ids: words.map(w => w.id) },
    baru: { label: 'Belum dilatih', ids: words.filter(w => !progress.cards[w.id]).map(w => w.id) },
    ulang: { label: 'Perlu diulang', ids: due(progress.cards, Date.now()).filter(inSource) },
  };
  const { ids } = decks[deck];

  if (round && !isDone(round)) {
    const rate = known => {
      const id = current(round);
      update(old => {
        const now = Date.now();
        const next = countAnswer(old, now);
        return isFirstTry(round) ? { ...next, cards: answer(next.cards, id, known, now) } : next;
      });
      setRound(submit(round, known));
    };
    return (
      <div className="narrow">
        <button type="button" className="back" onClick={() => setRound(null)}>‹ Berhenti berlatih</button>
        <h1 tabIndex="-1">Kartu Hafalan</h1>
        <Card key={`${current(round)}-${current(round) in round.first}-${round.pending.length}`} word={wordById[current(round)]} side={side} left={round.pending.length} onRate={rate} />
      </div>
    );
  }

  return (
    <>
      <h1 tabIndex="-1">Kartu Hafalan</h1>
      {round && <p className="success" role="status">Latihan selesai. {firstTryCorrect(round)} dari {Object.keys(round.first).length} kata langsung diingat.</p>}
      <form className="section" onSubmit={e => { e.preventDefault(); setRound(startRound(shuffle(ids))); }}>
        <Choices legend="Kumpulan kata" name="source" value={source} onChange={setSource} options={[['1', 'Bab 1'], ['0', 'Kata latihan kana']]} />
        <Choices legend="Pilih kartu" name="deck" value={deck} onChange={setDeck} options={Object.entries(decks).map(([k, d]) => [k, `${d.label} (${d.ids.length})`])} />
        <Choices legend="Yang ditampilkan dulu" name="side" value={side} onChange={setSide} options={[['kana', 'Kata Jepang'], ['arti', 'Arti Indonesia']]} />
        {ids.length === 0 && <p>{deck === 'baru' ? 'Semua kata sudah pernah dilatih.' : 'Tidak ada kata yang perlu diulang sekarang.'}</p>}
        <button className="btn primary fit" disabled={ids.length === 0}>Mulai {ids.length} kartu</button>
      </form>
      <section className="section">
        <h2>Tahap ingatan</h2>
        <Stages queue={progress.cards} label="Jumlah kata per tahap ingatan" />
        <p className="small muted">Kata yang kamu ingat naik satu tahap dan muncul lagi setelah jeda yang tertulis. Kata yang lupa turun satu tahap.</p>
      </section>
    </>
  );
}

export const Choices = ({ legend, name, value, onChange, options }) => (
  <fieldset className="choices">
    <legend>{legend}</legend>
    {options.map(([key, label]) => (
      <label key={key}><input type="radio" name={name} checked={value === key} onChange={() => onChange(key)} /><span>{label}</span></label>
    ))}
  </fieldset>
);

function Card({ word, side, left, onRate }) {
  const [open, setOpen] = useState(false);
  const speak = useJapaneseVoice();
  const flip = useRef(null);
  const first = useRef(null);
  useEffect(() => { (open ? first : flip).current?.focus({ preventScroll: true }); }, [open]);

  const kana = <KanaCells text={word.kana} />;
  const arti = <p className="card-meaning">{word.arti}</p>;
  return (
    <section className="section">
      <p className="small muted">Sisa {left} kartu.</p>
      <div className="flash">
        {side === 'kana' ? kana : arti}
        {open && <div className="flash-back">{side === 'kana' ? arti : kana}<p className="muted">{word.jenis}, {word.bab ? `Bab ${word.bab}` : 'latihan kana'}</p></div>}
      </div>
      {speak && (open || side === 'kana') && (
        <button type="button" className="btn fit" onClick={() => speak(word.kana)}><Icon name="sound" /> Dengarkan suara perangkat</button>
      )}
      {open ? (
        <div className="actions">
          <button ref={first} type="button" className="btn" onClick={() => onRate(false)}>Belum ingat</button>
          <button type="button" className="btn primary" onClick={() => onRate(true)}>Ingat</button>
        </div>
      ) : <button ref={flip} type="button" className="btn primary" onClick={() => setOpen(true)}>Balik kartu</button>}
    </section>
  );
}
