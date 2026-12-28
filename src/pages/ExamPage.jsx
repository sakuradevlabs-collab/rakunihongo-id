import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router';
import { useProgress } from '../app/ProgressProvider.jsx';
import { scrollToTop } from '../app/smoothScroll.js';
import { Choices } from '../components/Choices.jsx';
import { Ja } from '../components/Japanese.jsx';
import { Lines } from '../components/Lines.jsx';
import { PageTitle } from '../components/PageTitle.jsx';
import { buildExam, EXAMS, examSize, SECTIONS } from '../data/exam/index.js';
import { finishExam, setAnswer, startExam, toggleMark } from '../domain/exam.js';
import { NotFoundPage } from './NotFoundPage.jsx';

const DISCLAIMER = 'Ini latihan buatan sendiri, bukan soal resmi JLPT\nHasilnya bukan nilai atau sertifikat JLPT dan tidak memprediksi kelulusan';
const date = at => new Date(at).toLocaleString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const sum = scores => scores.reduce(([a, b], [c, d]) => [a + c, b + d], [0, 0]);
const duration = ms => `${Math.max(1, Math.round(ms / 60000))} menit`;

export function ExamPage() {
  const { progress, update } = useProgress();
  const navigate = useNavigate();
  const [level, setLevel] = useState(progress.exam?.level ?? 'n5');
  const [timed, setTimed] = useState('ya');
  const [replace, setReplace] = useState(false);
  const exam = EXAMS[level];
  const start = () => {
    update(old => startExam(old, level, Math.floor(Math.random() * 2 ** 31), timed === 'ya' ? exam.minutes : null, Date.now()));
    navigate('/ujian/soal');
  };
  return (
    <>
      <PageTitle jp="もぎしけん">Ujian Latihan</PageTitle>
      {progress.exam && (
        <div className="feedback ok">
          <h2>Ujian {EXAMS[progress.exam.level].name} belum selesai</h2>
          <p>{Object.keys(progress.exam.answers).length} dari {examSize(progress.exam.level)} soal sudah dijawab{progress.exam.endsAt && ', dan waktunya tetap berjalan'}</p>
          <Link className="btn primary fit" to="/ujian/soal">Lanjutkan ujian</Link>
        </div>
      )}
      <Choices legend="Level" name="level" value={level} onChange={setLevel} options={Object.entries(EXAMS).map(([id, e]) => [id, `${e.name}, Bab ${e.from}–${e.to}`])} />
      <Choices legend="Waktu" name="waktu" value={timed} onChange={setTimed} options={[['ya', `${exam.minutes} menit`], ['tidak', 'Tanpa batas waktu']]} />
      <section className="section">
        <h2>Petunjuk</h2>
        <ul className="bullets">
          <li>{examSize(level)} soal dalam 3 bagian: 15 kanji dan kosakata, 15 tata bahasa, dan {examSize(level) - 30} membaca</li>
          <li>Kamu boleh berpindah soal, mengubah jawaban, dan menandai soal yang ingin dicek lagi</li>
          <li>Kunci jawaban dan pembahasan baru muncul setelah jawaban dikirim</li>
          {timed === 'ya' && <li>Waktu tetap berjalan walaupun halaman ditutup, dan jawaban terkirim sendiri saat waktu habis</li>}
          <li>Soal dipilih acak, jadi paketnya berbeda setiap kali</li>
        </ul>
        <details><summary>Cara mengerjakan dengan tenang</summary>
          <ul className="bullets">
            <li>Kerjakan soal yang kamu yakin lebih dulu, lalu kembali ke soal yang ditandai</li>
            <li>Pada soal tata bahasa, lihat kata tepat sebelum dan sesudah bagian yang kosong</li>
            <li>Pada bagian membaca, baca pertanyaannya dulu, lalu cari kalimat yang menjawabnya</li>
            <li>Kalau ragu, coret pilihan yang pasti salah dan tetap isi jawaban</li>
          </ul>
        </details>
      </section>
      <p className="note"><Lines text={DISCLAIMER} /></p>
      {replace ? (
        <div className="feedback no" role="alertdialog" aria-label="Konfirmasi">
          <p><Lines text={'Jawaban ujian yang belum selesai akan dihapus\nMulai ujian baru?'} /></p>
          <div className="actions"><button type="button" className="btn danger" onClick={start}>Mulai ujian baru</button><button type="button" autoFocus className="btn" onClick={() => setReplace(false)}>Batal</button></div>
        </div>
      ) : <button type="button" className={`btn fit${progress.exam ? '' : ' primary'}`} onClick={() => progress.exam ? setReplace(true) : start()}>Mulai ujian {exam.name}</button>}
      {progress.exams.length > 0 && (
        <section className="section">
          <h2>Riwayat ujian</h2>
          <ol className="column">
            {progress.exams.map(r => {
              const [right, total] = sum(r.scores);
              return <li key={r.at}><Link className="row" to={`/ujian/hasil/${r.at}`}><span className="cell"><span>{EXAMS[r.level].name}</span></span>
                <span className="row-text"><strong>{right} dari {total} benar</strong><span className="row-status">{date(r.at)}, {duration(r.took)}</span></span></Link></li>;
            })}
          </ol>
          <p className="small muted">Paling banyak 20 ujian terakhir disimpan di browser ini</p>
        </section>
      )}
    </>
  );
}

export function ExamRunPage() {
  const { progress } = useProgress();
  // Setelah dikirim, progress.exam kosong dan hasil terbaru ada di urutan pertama riwayat.
  const had = useRef(!!progress.exam);
  if (progress.exam) return <Run key={progress.exam.seed} exam={progress.exam} />;
  return <Navigate replace to={had.current && progress.exams[0] ? `/ujian/hasil/${progress.exams[0].at}` : '/ujian'} />;
}

function Run({ exam }) {
  const { update } = useProgress();
  const questions = useMemo(() => buildExam(exam.level, exam.seed), [exam.level, exam.seed]);
  const [at, setAt] = useState(() => { const open = questions.findIndex((_, i) => !(i in exam.answers)); return open === -1 ? 0 : open; });
  const [confirm, setConfirm] = useState(false);
  const [now, setNow] = useState(Date.now());
  const heading = useRef(null);
  const send = () => update(old => finishExam(old, questions, Date.now()));
  const left = exam.endsAt ? Math.max(0, Math.ceil((exam.endsAt - now) / 1000)) : null;

  useEffect(() => {
    if (!exam.endsAt) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [exam.endsAt]);
  useEffect(() => { if (left === 0) send(); }, [left === 0]);

  const go = i => { setAt(i); setConfirm(false); scrollToTop(); requestAnimationFrame(() => heading.current?.focus({ preventScroll: true })); };
  const q = questions[at];
  const section = SECTIONS.findIndex(([id]) => id === q.section);
  const empty = questions.filter((_, i) => !(i in exam.answers)).length;
  const marked = !!exam.marks[at];
  return (
    <div className="narrow">
      <Link className="back" to="/ujian">‹ Keluar, jawaban tetap tersimpan</Link>
      <div className="exam-head">
        <h1 tabIndex="-1" className="exam-title">Ujian latihan {EXAMS[exam.level].name}</h1>
        {left !== null && <p className={`exam-time${left <= 60 ? ' short' : ''}`} role="timer">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</p>}
      </div>
      {left !== null && left <= 60 && left > 55 && <p className="sr-only" role="status">Sisa waktu satu menit</p>}
      <section className="section">
        <p className="small muted">Bagian {section + 1}, {SECTIONS[section][1]}</p>
        <h2 tabIndex="-1" ref={heading}>Soal {at + 1} dari {questions.length}</h2>
        {q.passage && <Passage passage={q.passage} />}
        {q.qLang === 'ja' ? <Ja as="p" className="exam-q">{q.q}</Ja> : <p className="exam-q"><Lines text={q.q} /></p>}
        {q.jp && <Ja as="p" className="sentence">{q.jp}</Ja>}
        <fieldset className="exam-options">
          <legend className="sr-only">Pilihan jawaban</legend>
          {q.options.map((o, i) => (
            <label key={i}><input type="radio" name={`soal-${at}`} checked={exam.answers[at] === i} onChange={() => update(old => old.exam ? setAnswer(old, at, i) : old)} />
              <span lang={q.lang === 'ja' ? 'ja' : undefined}>{o}</span></label>
          ))}
        </fieldset>
        <button type="button" className="btn fit" aria-pressed={marked} onClick={() => update(old => toggleMark(old, at))}>{marked ? 'Hapus tanda soal ini' : 'Tandai soal ini'}</button>
      </section>
      <nav className="pager" aria-label="Pindah soal">
        {at > 0 && <button type="button" className="btn" onClick={() => go(at - 1)}>‹ Sebelumnya</button>}
        {at < questions.length - 1 && <button type="button" className="btn primary next" onClick={() => go(at + 1)}>Berikutnya ›</button>}
      </nav>
      <section className="section">
        <h2>Semua soal</h2>
        <p className="small muted">Kotak berwarna sudah dijawab, bintang berarti ditandai</p>
        <ol className="exam-map">
          {questions.map((_, i) => {
            const done = i in exam.answers;
            return <li key={i}><button type="button" className={done ? 'done' : undefined} aria-current={i === at ? 'true' : undefined}
              aria-label={`Soal ${i + 1}, ${done ? 'sudah dijawab' : 'belum dijawab'}${exam.marks[i] ? ', ditandai' : ''}`} onClick={() => go(i)}>{i + 1}{exam.marks[i] && <span aria-hidden="true">★</span>}</button></li>;
          })}
        </ol>
        {confirm ? (
          <div className="feedback no" role="alertdialog" aria-label="Konfirmasi">
            <p><Lines text={`${empty ? `${empty} soal belum dijawab dan akan dihitung salah` : 'Semua soal sudah dijawab'}\nKirim jawaban sekarang?`} /></p>
            <div className="actions"><button type="button" className="btn primary" onClick={send}>Ya, kirim jawaban</button><button type="button" autoFocus className="btn" onClick={() => setConfirm(false)}>Kembali ke soal</button></div>
          </div>
        ) : <button type="button" className="btn fit" onClick={() => setConfirm(true)}>Kirim jawaban</button>}
      </section>
    </div>
  );
}

const Passage = ({ passage }) => (
  <article className="passage"><h3>{passage.title}</h3>{passage.lines.map((l, i) => <Ja as="p" key={i}>{l}</Ja>)}</article>
);

const ADVICE = {
  kata: ['Latih kanji dan kosakata lagi', '/kanji', 'Buka Kanji'],
  pola: ['Baca lagi pola yang salah lewat tautan di pembahasan', '/ulangan', 'Buka Ulangan'],
  baca: ['Biasakan membaca dialog utuh, lalu jawab soalnya', '/pelajaran', 'Buka Pelajaran'],
};

export function ExamResultPage() {
  const { at } = useParams();
  const { progress } = useProgress();
  const result = progress.exams.find(r => String(r.at) === at);
  return result ? <Result key={at} result={result} /> : <NotFoundPage />;
}

function Result({ result }) {
  const [filter, setFilter] = useState('salah');
  const questions = useMemo(() => buildExam(result.level, result.seed), [result]);
  // Jika isi situs berubah setelah ujian, paket soal lama tidak bisa disusun ulang dengan tepat.
  const same = questions.length === result.ids.length && questions.every((q, i) => q.id === result.ids[i]);
  const [right, total] = sum(result.scores);
  const share = result.scores.map(([a, b]) => a / b);
  const weakest = share.indexOf(Math.min(...share));
  const [advice, to, label] = ADVICE[SECTIONS[weakest][0]];
  const shown = questions.map((q, i) => ({ q, i, mine: result.answers[i] })).filter(x => filter === 'semua' || x.mine !== x.q.answer);
  const extra = result.scores[1][0] < result.scores[1][1];
  return (
    <div className="narrow">
      <Link className="back" to="/ujian">‹ Ujian Latihan</Link>
      <h1 tabIndex="-1">Hasil ujian {EXAMS[result.level].name}</h1>
      <p className="lead">{right} dari {total} jawaban benar</p>
      <p className="muted">{date(result.at)}, dikerjakan {duration(result.took)}, {total - Object.keys(result.answers).length} soal tidak dijawab</p>
      <dl className="score">
        {SECTIONS.map(([id, name], i) => (
          <div key={id}><dt>{name}</dt><dd>{result.scores[i][0]} dari {result.scores[i][1]}</dd><span className="score-bar" aria-hidden="true"><span style={{ width: `${share[i] * 100}%` }} /></span></div>
        ))}
      </dl>
      {right < total ? (
        <div className="section">
          <h2>Langkah berikutnya</h2>
          <p><Lines text={`Bagian yang paling perlu dilatih: ${SECTIONS[weakest][1]}\n${advice}${extra ? '\nSoal tata bahasa yang salah sudah masuk Ulangan dan muncul mulai besok' : ''}`} /></p>
          <Link className="btn fit" to={to}>{label}</Link>
        </div>
      ) : <p className="success">Semua jawabanmu benar</p>}
      <p className="note"><Lines text={DISCLAIMER} /></p>
      <section className="section">
        <h2>Pembahasan</h2>
        {!same ? <p>Isi situs sudah diperbarui sejak ujian ini, jadi pembahasannya tidak bisa ditampilkan lagi</p> : (
          <>
            <Choices legend="Tampilkan" name="tampil" value={filter} onChange={setFilter} options={[['salah', 'Salah atau kosong'], ['semua', 'Semua soal']]} />
            {shown.length === 0 && <p>Tidak ada soal yang salah</p>}
            <ol className="answers">
              {shown.map(({ q, i, mine }) => {
                const ok = mine === q.answer;
                const lang = q.lang === 'ja' ? 'ja' : undefined;
                return (
                  <li key={i}>
                    <h3>Soal {i + 1} <span className={`tag ${ok ? 'good' : 'bad'}`}>{ok ? '✓ Benar' : mine === undefined ? 'Tidak dijawab' : '✕ Belum tepat'}</span></h3>
                    {q.passage && <details><summary>Lihat bacaan</summary><Passage passage={q.passage} /></details>}
                    {q.qLang === 'ja' ? <Ja as="p">{q.q}</Ja> : <p><Lines text={q.q} /></p>}
                    {q.jp && <Ja as="p" className="answers-jp">{q.jp}</Ja>}
                    {!ok && mine !== undefined && <p>Jawabanmu: <span lang={lang}>{q.options[mine]}</span></p>}
                    <p>Jawaban benar: <strong lang={lang}>{q.options[q.answer]}</strong></p>
                    <p className="muted"><Lines text={q.why} /></p>
                    {q.link && <p><Link to={q.link}>{q.linkText}</Link></p>}
                  </li>
                );
              })}
            </ol>
          </>
        )}
      </section>
    </div>
  );
}
