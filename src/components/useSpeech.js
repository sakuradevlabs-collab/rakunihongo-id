import { useEffect, useRef, useState } from 'react';
import { japaneseVoices, spoken } from '../domain/speech.js';

const synth = typeof window === 'undefined' ? null : window.speechSynthesis ?? null;
const find = () => synth ? japaneseVoices(synth.getVoices()) : [];
const WAIT_VOICES = 1500; // daftar suara sering datang terlambat
const WAIT_START = 8000;

// Suara Jepang bawaan perangkat.
// play menerima [{ text, voice, name }]: voice 0 atau 1 untuk membedakan dua pembicara.
export function useSpeech() {
  const [voices, setVoices] = useState(find);
  const [searching, setSearching] = useState(!!synth);
  const [state, setState] = useState({ status: 'diam', name: null, failed: false });
  const run = useRef(0);
  const timer = useRef(null);
  const words = useRef(null); // tanpa rujukan ini, Chrome bisa membuang ucapan sebelum selesai

  useEffect(() => {
    if (!synth) return;
    const update = () => setVoices(find());
    update();
    synth.addEventListener?.('voiceschanged', update);
    const wait = setTimeout(() => { update(); setSearching(false); }, WAIT_VOICES);
    return () => { synth.removeEventListener?.('voiceschanged', update); clearTimeout(wait); clearTimeout(timer.current); run.current++; synth.cancel(); };
  }, []);

  const stop = () => {
    run.current++;
    clearTimeout(timer.current);
    synth?.cancel();
    setState({ status: 'diam', name: null, failed: false });
  };
  const play = (parts, rate = 0.9) => {
    stop();
    const mine = run.current;
    const live = () => mine === run.current;
    const speak = i => {
      if (!live()) return;
      if (i === parts.length) { setState({ status: 'diam', name: null, failed: false }); return; }
      const { text, voice = 0, name = null } = parts[i];
      const u = words.current = new SpeechSynthesisUtterance(spoken(text));
      u.voice = voices[voice] ?? voices[0];
      u.lang = 'ja-JP';
      u.rate = rate;
      if (voice && !voices[voice]) u.pitch = 0.7;
      u.onstart = () => { if (live()) { clearTimeout(timer.current); setState({ status: 'putar', name, failed: false }); } };
      u.onend = () => speak(i + 1);
      // not-allowed: browser menunggu tombol ditekan dulu, jadi bukan kerusakan.
      u.onerror = e => { if (live()) { clearTimeout(timer.current); run.current++; setState({ status: 'diam', name: null, failed: e.error !== 'not-allowed' }); } };
      synth.speak(u);
    };
    setState({ status: 'siap', name: null, failed: false });
    timer.current = setTimeout(() => { if (live()) setState(s => ({ ...s, failed: true })); }, WAIT_START);
    speak(0);
  };
  return { ready: voices.length > 0, searching: searching && !voices.length, play, stop, ...state };
}
