import { Link } from 'react-router';
import { useProgress } from '../app/ProgressProvider.jsx';
import { Chibi } from '../components/Chibi.jsx';
import { HeroKana } from '../components/HeroKana.jsx';
import { lessonPatternById, lessonPatternIds, lessons } from '../data/lessons/index.js';
import { kanaById } from '../data/kana.js';
import { allKanji, parseKanjiKey } from '../data/kanji/index.js';
import { conversations } from '../data/conversations/index.js';
import { patternChapters } from '../data/patterns/index.js';
import { vocabulary, wordById } from '../data/vocabulary.js';
import { nextPattern, patternStatus } from '../domain/progress.js';
import { due } from '../domain/schedule.js';
import { Lines } from '../components/Lines.jsx';

export function HomePage() {
  const { progress } = useProgress();
  const next = nextPattern(progress, lessonPatternIds);
  const { pattern, lesson } = next ? lessonPatternById[next] : { lesson: lessons.at(-1) };
  const started = lessonPatternIds.some(id => patternStatus(progress, id) !== 'baru');
  const dueCount = due(progress.exercises, Date.now()).length;
  const known = Object.keys(progress.cards).filter(id => wordById[id]).length;
  const kanaKnown = Object.keys(progress.kana).length;
  const kanaDue = due(progress.kana, Date.now()).length;

  const kanjiKnown = new Set(Object.keys(progress.kanji).filter(parseKanjiKey).map(k => k.split(':')[0])).size;
  const kanjiDue = due(progress.kanji, Date.now()).filter(parseKanjiKey).length;
  const lastExam = progress.exams[0]?.scores.reduce(([a, b], [c, d]) => [a + c, b + d], [0, 0]);
  const talks = conversations.filter(c => patternStatus(progress, c.id) === 'selesai').length;

  return (
    <>
      <section className="hero">
        <h1 tabIndex="-1" className="hero-title">
          <HeroKana text={lesson.title} />
        </h1>
        <div className="hero-foot">
        <div className="panel">
        <p className="lead">
          <Lines text={!next ? 'Semua pelajaran yang tersedia sudah selesai\nJaga ingatanmu lewat ulangan dan kartu kosakata'
            : started ? `Kamu sedang di Bab ${lesson.number}, ${lesson.subtitle.toLowerCase()}`
            : 'Artinya “salam kenal”\nBelajar bahasa Jepang dari nol, dijelaskan dalam bahasa Indonesia'} />
        </p>
        <div className="actions">
          {next ? <Link className="btn primary" to={`/pelajaran/${lesson.number}/${next}`}>{started ? 'Lanjutkan belajar' : 'Mulai Bab 1'}</Link>
            : <Link className="btn primary" to="/ulangan">Buka ulangan</Link>}
          {!started && <Link className="btn" to="/pelajaran/kana/hiragana">Belajar hiragana dulu</Link>}
          {started && pattern && <span className="muted">Berikutnya: {pattern.arti.replaceAll('\n', ', ')}</span>}
        </div>
        </div>
        <div className="pair"><Chibi pose="boy-front" delay={0.15} /><Chibi pose="girl-front" delay={0.25} /></div>
        </div>
      </section>
      <ul className="tasks">
        <li><Link to="/pelajaran/kana/hiragana"><strong>Membaca kana</strong><span>{kanaDue ? `${kanaDue} bunyi perlu diulang` : `${kanaKnown} dari ${Object.keys(kanaById).length} bunyi pernah dilatih`}</span></Link></li>
        <li><Link to="/ulangan"><strong>Ulangan</strong><span>{dueCount ? `${dueCount} soal menunggu diulang` : 'Belum ada soal yang perlu diulang'}</span></Link></li>
        <li><Link to="/kosakata"><strong>Kosakata</strong><span>{known} dari {vocabulary.length.toLocaleString('id-ID')} kata pernah dilatih</span></Link></li>
        <li><Link to="/pola"><strong>Pola Kalimat</strong><span>{patternChapters.length} bab untuk dibaca dan dicari</span></Link></li>
        <li><Link to="/kanji"><strong>Kanji</strong><span>{kanjiDue ? `${kanjiDue} soal perlu diulang` : `${kanjiKnown} dari ${allKanji.length} kanji pernah dilatih`}</span></Link></li>
        <li><Link to="/pelajaran#percakapan"><strong>Percakapan</strong><span>{talks} dari {conversations.length} percakapan selesai</span></Link></li>
        <li><Link to="/mendengar"><strong>Mendengar</strong><span>Latihan mendengar kata, kalimat, dan percakapan</span></Link></li>
        <li><Link to="/permainan"><strong>Permainan</strong><span>5 permainan untuk kana, kata, kanji, dan kalimat</span></Link></li>
        <li><Link to="/ujian"><strong>Ujian Latihan</strong><span>{progress.exam ? 'Ujianmu belum selesai' : lastExam ? `Ujian terakhir: ${lastExam[0]} dari ${lastExam[1]} benar` : 'Paket soal N5 dan N4 dengan pembahasan'}</span></Link></li>
        <li><Link to="/kamus"><strong>Kamus</strong><span>Cari kata Jepang atau artinya, lengkap dengan contoh</span></Link></li>
        <li><Link to="/tersimpan"><strong>Tersimpan</strong><span>{Object.keys(progress.saved).length} materi tersimpan</span></Link></li>
        <li><Link to="/catatan"><strong>Catatan Saya</strong><span>{Object.keys(progress.notes).length} catatan</span></Link></li>
        <li><Link to="/hasil"><strong>Hasil Belajar</strong><span>{Object.keys(progress.days).length} hari belajar tercatat</span></Link></li>
      </ul>
    </>
  );
}
