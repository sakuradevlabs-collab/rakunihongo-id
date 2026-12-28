import { useState } from 'react';
import { useProgress } from '../app/ProgressProvider.jsx';
import { kanjiById, kanjiQuestion, parseKanjiKey } from '../data/kanji/index.js';
import { countAnswer } from '../domain/progress.js';
import { current, firstTryCorrect, isDone, isFirstTry, shuffle, startRound, submit } from '../domain/round.js';
import { answer } from '../domain/schedule.js';
import { ChoiceQuestion } from './ChoiceQuestion.jsx';
import { Ja } from './Japanese.jsx';

export const kanjiExplain = q => q.mode === 'arti' ? `${q.id} berarti ${kanjiById[q.id].arti}\nContohnya ${kanjiById[q.id].words[0].kanji}（${kanjiById[q.id].words[0].kana}）, ${kanjiById[q.id].words[0].arti}`
  : `${q.word.kanji} dibaca ${q.word.kana}\nArtinya ${q.word.arti}`;

export function KanjiQuestion({ item, ...rest }) {
  const [q] = useState(() => kanjiQuestion(item.id, item.mode));
  return <ChoiceQuestion heading={q.mode === 'arti' ? 'Apa arti kanji ini?' : 'Bagaimana cara membaca kata ini?'}
    face={<Ja as="p" className="kanji-ask">{q.mode === 'arti' ? q.id : q.word.kanji}</Ja>}
    options={q.options} lang={q.mode === 'arti' ? 'id' : 'ja'} explain={kanjiExplain(q)} {...rest} />;
}

// keys = daftar "kanji:mode". Yang salah muncul lagi sampai benar, dan hasil percobaan pertama masuk jadwal ulang.
export function KanjiPractice({ keys, onStop, onDone }) {
  const { update } = useProgress();
  const [round, setRound] = useState(() => startRound(shuffle(keys)));
  const [turn, setTurn] = useState(0);
  const key = current(round);
  return (
    <div className="narrow">
      <button type="button" className="back" onClick={onStop}>‹ Berhenti berlatih</button>
      <h1 tabIndex="-1">Latihan kanji</h1>
      <KanjiQuestion key={turn} item={parseKanjiKey(key)} status={`Sisa ${round.pending.length} soal${isFirstTry(round) ? '' : ', coba lagi soal ini'}`} note="Soal ini akan muncul lagi sampai terjawab benar"
        onAnswer={correct => update(old => {
          const now = Date.now();
          const next = countAnswer(old, now);
          return isFirstTry(round) ? { ...next, kanji: answer(next.kanji, key, correct, now) } : next;
        })}
        onNext={correct => {
          const after = submit(round, correct);
          if (isDone(after)) return onDone({ right: firstTryCorrect(after), total: Object.keys(after.first).length });
          setRound(after); setTurn(turn + 1);
        }} />
    </div>
  );
}
