import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { useProgress } from '../app/ProgressProvider.jsx';
import { scrollToTop } from '../app/smoothScroll.js';
import { ChoiceQuestion } from '../components/ChoiceQuestion.jsx';
import { Choices } from '../components/Choices.jsx';
import { Icon } from '../components/Icon.jsx';
import { Ja } from '../components/Japanese.jsx';
import { Lines } from '../components/Lines.jsx';
import { PageTitle } from '../components/PageTitle.jsx';
import { useSpeech } from '../components/useSpeech.js';
import { listeningTalks, RANGES, rangeOptions, sentenceRound, talkQuestions, wordRound } from '../data/listening.js';
import { countAnswer, recordGame } from '../domain/progress.js';
import { NotFoundPage } from './NotFoundPage.jsx';

const MODES = {
  kata: { title: 'Mendengar kata', jp: 'ことば', cell: '語', text: 'Dengarkan satu kata, lalu pilih artinya', heading: 'Apa arti kata yang kamu dengar?', make: wordRound,
    rules: 'Ada 10 kata di setiap latihan\nSuara diputar otomatis dan bisa kamu ulangi sesering yang kamu mau\nTulisannya muncul setelah kamu menjawab' },
  kalimat: { title: 'Mendengar kalimat', jp: 'ぶん', cell: '文', text: 'Dengarkan satu kalimat, lalu pilih artinya', heading: 'Apa arti kalimat yang kamu dengar?', make: sentenceRound,
    rules: 'Ada 10 kalimat dari pola di bab yang kamu pilih\nDengarkan sampai selesai sebelum memilih jawaban\nTulisannya muncul setelah kamu menjawab' },
};
const scoreText = (best, total) => best ? `Hasil terbaik: ${best.best} dari ${total} benar` : 'Belum pernah dilatih';

export function ListeningPage() {
  const { progress } = useProgress();
  const speech = useSpeech();
  return (
    <>
      <PageTitle jp="きく">Mendengar</PageTitle>
      <p>Latih telingamu dari satu kata sampai percakapan utuh</p>
      {speech.ready ? <p className="small muted"><Lines text={'Latihan ini memakai suara Jepang dari perangkatmu, bukan rekaman orang\nPakai untuk mengenali kata, karena nada bicaranya bisa berbeda dari orang Jepang'} /></p> : <VoiceHelp searching={speech.searching} />}
      <ol className="column">
        {Object.entries(MODES).map(([id, m]) => {
          const plays = Object.entries(progress.games).filter(([k]) => k.startsWith(`dengar-${id}:`)).reduce((n, [, x]) => n + x.plays, 0);
          return <Row key={id} to={`/mendengar/${id}`} cell={m.cell} title={m.title} text={m.text} status={plays ? `Sudah dilatih ${plays} kali` : 'Belum pernah dilatih'} />;
        })}
      </ol>
      <section className="section">
        <h2>Mendengar percakapan</h2>
        <ol className="column">
          {listeningTalks.map(t => <Row key={t.id} to={`/mendengar/percakapan/${t.slug}`} cell="話" title={t.title} text={`${t.lines.length} ucapan, ${talkQuestions(t).length} soal`} status={scoreText(progress.games[`dengar-percakapan:${t.slug}`], talkQuestions(t).length)} />)}
        </ol>
      </section>
    </>
  );
}

const Row = ({ to, cell, title, text, status }) => (
  <li><Link className="row" to={to}>
    <Ja className="cell" aria-hidden="true"><span>{cell}</span></Ja>
    <span className="row-text"><strong>{title}</strong><span>{text}</span><span className="row-status">{status}</span></span>
  </Link></li>
);

function VoiceHelp({ searching, failed }) {
  if (searching) return <p role="status" className="muted">Mencari suara Jepang di perangkatmu...</p>;
  return (
    <section className="feedback no">
      <h2>{failed ? 'Suara belum terdengar?' : 'Belum ada suara Jepang di perangkat ini'}</h2>
      <p>{failed ? 'Periksa volume dan sambungan internet, lalu coba cara berikut' : 'Latihan mendengar baru bisa dimulai setelah suara Jepang tersedia'}</p>
      <dl className="details stacked">
        <div><dt>Laptop</dt><dd><Lines text={'Buka situs ini dengan Google Chrome atau Microsoft Edge\nKeduanya biasanya sudah punya suara Jepang dan perlu internet'} /></dd></div>
        <div><dt>HP Android</dt><dd><Lines text={'Buka situs ini dengan Google Chrome\nDi pengaturan HP, cari text-to-speech, lalu pasang data suara bahasa Jepang'} /></dd></div>
        <div><dt>iPhone dan iPad</dt><dd>Buka situs ini dengan Safari, lalu muat ulang halamannya</dd></div>
      </dl>
    </section>
  );
}

function Player({ speech, parts, primary = true }) {
  const busy = speech.status !== 'diam';
  return (
    <div className="player">
      <div className="actions">
        <button type="button" className={`btn${primary ? ' primary' : ''}`} onClick={() => busy ? speech.stop() : speech.play(parts)}><Icon name={busy ? 'stop' : 'sound'} /> {busy ? 'Hentikan' : 'Putar suara'}</button>
        <button type="button" className="btn" onClick={() => speech.play(parts, 0.6)}>Putar pelan</button>
      </div>
      <p className="small muted">{speech.status === 'siap' ? 'Menyiapkan suara...' : speech.status === 'putar' ? speech.name ? `${speech.name} sedang berbicara` : 'Sedang diputar' : 'Tekan Putar suara untuk mendengarkan'}</p>
      {speech.failed && <VoiceHelp failed />}
    </div>
  );
}

// Satu putaran soal. parts bisa sama untuk semua soal (percakapan) atau milik setiap soal.
function Round({ items, speech, heading, talk, onDone }) {
  const { update } = useProgress();
  const [turn, setTurn] = useState(0);
  const [seen, setSeen] = useState(false);
  const [answered, setAnswered] = useState(false);
  const [good, setGood] = useState([]);
  const item = items[turn];
  const parts = item.parts;
  useEffect(() => { if (!talk || turn === 0) speech.play(parts); }, [turn]);
  const last = turn === items.length - 1;
  return (
    <ChoiceQuestion key={turn} status={`Soal ${turn + 1} dari ${items.length}`} heading={item.heading ?? heading} options={item.options}
      face={<>
        <Player speech={speech} parts={parts} />
        {!talk && (seen || answered
          ? <Ja as="p" className="sentence center">{item.jp}</Ja>
          : <button type="button" className="btn fit" onClick={() => setSeen(true)}>Lihat tulisannya</button>)}
        {!talk && seen && !answered && <p className="small muted">Soal ini tidak menambah nilai karena tulisannya sudah kamu lihat</p>}
      </>}
      explain={item.explain} nextLabel={last ? 'Lihat hasil' : 'Lanjut'}
      onAnswer={correct => { setAnswered(true); setGood([...good, correct && !seen]); update(old => countAnswer(old, Date.now())); }}
      onNext={() => { speech.stop(); if (last) return onDone(good); setSeen(false); setAnswered(false); setTurn(turn + 1); }} />
  );
}

export function ListeningRoundPage() {
  const { mode } = useParams();
  return Object.hasOwn(MODES, mode) ? <Drill key={mode} id={mode} {...MODES[mode]} /> : <NotFoundPage />;
}

function Drill({ id, title, jp, heading, rules, make }) {
  const { progress, update } = useProgress();
  const speech = useSpeech();
  const [range, setRange] = useState('0');
  const [items, setItems] = useState(null);
  const [result, setResult] = useState(null);
  const key = `dengar-${id}:${range}`;
  const best = progress.games[key];
  const start = () => {
    setItems(make(RANGES[range]).map(q => ({ ...q, parts: [{ text: q.jp }], explain: q.arti })));
    setResult(null);
    scrollToTop();
  };
  const done = good => {
    const score = good.filter(Boolean).length;
    update(old => recordGame(old, key, score));
    setResult({ score, total: items.length, missed: items.filter((_, i) => !good[i]) });
    setItems(null);
    scrollToTop();
  };
  if (items) return (
    <div className="narrow">
      <button type="button" className="back" onClick={() => { speech.stop(); setItems(null); }}>‹ Berhenti berlatih</button>
      <h1 tabIndex="-1">{title}</h1>
      <Round items={items} speech={speech} heading={heading} onDone={done} />
    </div>
  );
  return (
    <div className="narrow">
      <Link className="back" to="/mendengar">‹ Semua latihan mendengar</Link>
      <PageTitle jp={jp}>{title}</PageTitle>
      {result && <div className="feedback ok" role="status"><h2>Selesai, {result.score} dari {result.total} benar</h2></div>}
      {result?.missed.length > 0 && (
        <section className="section">
          <h2>Dengarkan lagi</h2>
          <ul className="hear-list">{result.missed.map(q => <li key={q.jp}><HearButton speech={speech} text={q.jp} /><span><Ja>{q.jp}</Ja><span className="muted"><Lines text={q.arti} /></span></span></li>)}</ul>
        </section>
      )}
      <section className="section"><h2>Cara berlatih</h2><p><Lines text={rules} /></p></section>
      <Choices legend="Bab" name="bab" value={range} onChange={v => { setRange(v); setResult(null); }} options={rangeOptions} />
      {best && <p className="muted">{scoreText(best, 10)}</p>}
      {speech.ready ? <button type="button" className="btn primary fit" onClick={start}>{result ? 'Latihan lagi' : 'Mulai mendengar'}</button> : <VoiceHelp searching={speech.searching} />}
    </div>
  );
}

const HearButton = ({ speech, text, voice }) => (
  <button type="button" className="btn hear" aria-label={`Dengarkan ${text}`} onClick={() => speech.play([{ text, voice }])}><Icon name="sound" /></button>
);

export function ListeningTalkPage() {
  const { slug } = useParams();
  const talk = listeningTalks.find(t => t.slug === slug);
  return talk ? <TalkDrill key={slug} talk={talk} /> : <NotFoundPage />;
}

function TalkDrill({ talk }) {
  const { update } = useProgress();
  const speech = useSpeech();
  const [stage, setStage] = useState('siap');
  const [score, setScore] = useState(0);
  const names = Object.keys(talk.roles);
  const parts = talk.lines.map(l => ({ text: l.jp, voice: names.indexOf(l.who), name: talk.roles[l.who] }));
  const [items] = useState(() => talkQuestions(talk).map(q => ({ heading: <Lines text={q.q} />, options: q.options, explain: q.why, parts })));
  const go = name => { setStage(name); scrollToTop(); };
  const done = good => {
    const n = good.filter(Boolean).length;
    setScore(n);
    update(old => recordGame(old, `dengar-percakapan:${talk.slug}`, n));
    go('hasil');
  };
  return (
    <div className="narrow">
      <Link className="back" to="/mendengar">‹ Semua latihan mendengar</Link>
      <h1 tabIndex="-1">{talk.title}</h1>
      {stage === 'siap' && (
        <>
          <p><Lines text={talk.context} /></p>
          <section className="section"><h2>Cara berlatih</h2><p><Lines text={`Dengarkan percakapan antara ${names.map(n => talk.roles[n]).join(' dan ')}\nJawab ${items.length} soal tentang isinya\nKamu boleh memutar ulang kapan saja\nTulisan percakapannya muncul setelah semua soal dijawab`} /></p></section>
          {speech.ready ? <button type="button" className="btn primary fit" onClick={() => go('soal')}>Mulai mendengar</button> : <VoiceHelp searching={speech.searching} />}
        </>
      )}
      {stage === 'soal' && <Round talk items={items} speech={speech} onDone={done} />}
      {stage === 'hasil' && (
        <>
          <div className="feedback ok" role="status"><h2>Selesai, {score} dari {items.length} benar</h2></div>
          <section className="section">
            <h2>Isi percakapan</h2>
            <Player speech={speech} parts={parts} primary={false} />
            <ol className="dialog">
              {talk.lines.map((l, i) => (
                <li key={i} className={`with-hear${l.who === names[0] ? ' me' : ''}`}>
                  <HearButton speech={speech} text={l.jp} voice={names.indexOf(l.who)} />
                  <div><span className="who">{talk.roles[l.who]}</span><Ja as="p">{l.jp}</Ja><p className="muted"><Lines text={l.arti} /></p></div>
                </li>
              ))}
            </ol>
          </section>
          <div className="actions">
            <button type="button" className="btn primary" onClick={() => go('soal')}>Latihan lagi</button>
            <Link className="btn" to={`/pelajaran/percakapan/${talk.slug}`}>Pelajari percakapan ini</Link>
          </div>
        </>
      )}
    </div>
  );
}
