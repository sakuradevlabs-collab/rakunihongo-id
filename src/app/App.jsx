import { useEffect, useRef } from 'react';
import { animate, MotionConfig, useReducedMotion } from 'motion/react';
import { Link, Navigate, NavLink, Route, Routes, useLocation } from 'react-router';
import { useProgress } from './ProgressProvider.jsx';
import { scrollToTop, startSmoothScroll } from './smoothScroll.js';
import { Perch } from '../components/Chibi.jsx';
import { Backdrop } from '../components/Backdrop.jsx';
import { Icon } from '../components/Icon.jsx';
import { HomePage } from '../pages/HomePage.jsx';
import { LessonListPage } from '../pages/LessonListPage.jsx';
import { ChapterPage } from '../pages/ChapterPage.jsx';
import { KanaPage } from '../pages/KanaPage.jsx';
import { ConversationPage } from '../pages/ConversationPage.jsx';
import { LessonPage } from '../pages/LessonPage.jsx';
import { PatternsPage } from '../pages/PatternsPage.jsx';
import { VocabularyPage } from '../pages/VocabularyPage.jsx';
import { ReviewPage } from '../pages/ReviewPage.jsx';
import { ResultsPage } from '../pages/ResultsPage.jsx';
import { SettingsPage } from '../pages/SettingsPage.jsx';
import { KanjiDetailPage, KanjiGroupPage, KanjiPage } from '../pages/KanjiPage.jsx';
import { GamePage, GamesPage } from '../pages/GamesPage.jsx';
import { ListeningPage, ListeningRoundPage, ListeningTalkPage } from '../pages/ListeningPage.jsx';
import { ExamPage, ExamResultPage, ExamRunPage } from '../pages/ExamPage.jsx';
import { DictionaryPage, WordPage } from '../pages/DictionaryPage.jsx';
import { SavedPage } from '../pages/SavedPage.jsx';
import { NotesPage } from '../pages/NotesPage.jsx';
import { ErrorBoundary } from '../components/ErrorBoundary.jsx';
import { NotFoundPage } from '../pages/NotFoundPage.jsx';

// wide: hanya di menu samping laptop. Di HP dibuka dari Beranda, karena menu bawah muat lima.
const MENU = [
  { to: '/', label: 'Beranda', jp: 'ホーム', icon: 'home', end: true },
  { to: '/pelajaran', label: 'Pelajaran', jp: '学習教材', icon: 'book' },
  { to: '/pola', label: 'Pola Kalimat', short: 'Pola', jp: '文型', icon: 'pattern' },
  { to: '/kosakata', label: 'Kosakata', jp: '語彙', icon: 'cards' },
  { to: '/kanji', label: 'Kanji', jp: '漢字', icon: 'kanji', wide: true },
  { to: '/mendengar', label: 'Mendengar', jp: '聴解', icon: 'sound', wide: true },
  { to: '/ulangan', label: 'Ulangan', jp: '復習', icon: 'repeat' },
  { to: '/permainan', label: 'Permainan', jp: 'ゲーム', icon: 'game', wide: true },
  { to: '/ujian', label: 'Ujian Latihan', jp: '模擬試験', icon: 'exam', wide: true },
];
const EXTRA = [
  { to: '/kamus', label: 'Kamus', jp: '辞書', icon: 'search', wide: true },
  { to: '/tersimpan', label: 'Tersimpan', jp: '保存', icon: 'save', wide: true },
  { to: '/catatan', label: 'Catatan Saya', jp: 'ノート', icon: 'note', wide: true },
  { to: '/hasil', label: 'Hasil Belajar', jp: '学習記録', icon: 'chart' },
  { to: '/pengaturan', label: 'Pengaturan', jp: '設定', icon: 'settings' },
];

const Menu = ({ items, className }) => (
  <ul className={`menu ${className}`}>
    {items.map(m => (
      <li key={m.to} className={m.wide ? 'wide-only' : undefined}>
        <NavLink to={m.to} end={m.end} aria-label={m.label}>
          <Icon name={m.icon} />
          <span className="full">{m.label}<span className="menu-jp" lang="ja" aria-hidden="true">{m.jp}</span></span>
          <span className="short">{m.short ?? m.label}</span>
        </NavLink>
      </li>
    ))}
  </ul>
);

export function App() {
  const { pathname, hash } = useLocation();
  const { saveFailed } = useProgress();
  const still = useReducedMotion();
  const main = useRef(null);
  const home = pathname === '/';

  useEffect(startSmoothScroll, []);

  useEffect(() => {
    scrollToTop();
    // Judul tab mengikuti judul halaman, tanpa hiasan kana di sampingnya.
    const h1 = document.querySelector('main h1');
    const latin = [...h1?.childNodes ?? []].filter(n => n.lang !== 'ja').map(n => n.textContent).join('').trim();
    document.title = home ? 'RAKUNIHONGO.ID' : `${latin || h1?.textContent || 'Belajar'} | RAKUNIHONGO.ID`;
    const target = hash && document.getElementById(hash.slice(1));
    if (target) { target.scrollIntoView(); target.setAttribute('tabindex', '-1'); target.focus({ preventScroll: true }); return; }
    document.querySelector('main h1')?.focus({ preventScroll: true });
    if (home || still) return;
    const rise = animate(main.current, { y: [28, 0] }, { type: 'spring', duration: 0.5, bounce: 0.15 });
    return () => rise.complete();
  }, [pathname, hash, home, still]);

  return (
    <MotionConfig reducedMotion="user">
    <div className="shell">
      <Backdrop />
      <a className="skip" href="#isi" onClick={e => { e.preventDefault(); document.getElementById('isi').focus(); }}>Langsung ke isi</a>
      <header className="side" data-lenis-prevent>
        <Link to="/" className="brand">RAKUNIHONGO.ID<span>IKKI SENSEI</span></Link>
        <nav aria-label="Menu utama">
          <Menu items={MENU} className="menu-main" />
          <Menu items={EXTRA} className="menu-extra" />
        </nav>
      </header>
      <main id="isi" tabIndex="-1" ref={main} className={home ? 'home' : 'sheet'}>
        <Perch pathname={pathname} />
        {saveFailed && <p className="note" role="status">Browser ini tidak mengizinkan penyimpanan, jadi progres hilang saat halaman ditutup</p>}
        <ErrorBoundary pathname={pathname}>
        <Routes>
          <Route index element={<HomePage />} />
          <Route path="pelajaran" element={<LessonListPage />} />
          <Route path="pelajaran/kana/:script" element={<KanaPage />} />
          <Route path="pelajaran/percakapan/:slug" element={<ConversationPage />} />
          <Route path="pelajaran/:bab" element={<ChapterPage />} />
          <Route path="pelajaran/:bab/:patternId" element={<LessonPage />} />
          <Route path="pola/:bab?" element={<PatternsPage />} />
          <Route path="kosakata/:bab?" element={<VocabularyPage />} />
          <Route path="kanji" element={<KanjiPage />} />
          <Route path="kanji/huruf/:id" element={<KanjiDetailPage />} />
          <Route path="kanji/:level/:no" element={<KanjiGroupPage />} />
          <Route path="kamus" element={<DictionaryPage />} />
          <Route path="kamus/:id" element={<WordPage />} />
          <Route path="tersimpan" element={<SavedPage />} />
          <Route path="catatan" element={<NotesPage />} />
          <Route path="permainan" element={<GamesPage />} />
          <Route path="permainan/:game" element={<GamePage />} />
          <Route path="mendengar" element={<ListeningPage />} />
          <Route path="mendengar/percakapan/:slug" element={<ListeningTalkPage />} />
          <Route path="mendengar/:mode" element={<ListeningRoundPage />} />
          <Route path="ujian" element={<ExamPage />} />
          <Route path="ujian/soal" element={<ExamRunPage />} />
          <Route path="ujian/hasil/:at" element={<ExamResultPage />} />
          <Route path="kartu" element={<Navigate to="/kosakata" replace />} />
          <Route path="ulangan" element={<ReviewPage />} />
          <Route path="hasil" element={<ResultsPage />} />
          <Route path="pengaturan" element={<SettingsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
        </ErrorBoundary>
      </main>
    </div>
    </MotionConfig>
  );
}
