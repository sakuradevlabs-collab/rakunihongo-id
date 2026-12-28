import { useEffect, useState } from 'react';

// Suara Jepang bawaan perangkat. Mengembalikan null bila tidak ada, supaya tombol suara tidak ditampilkan.
export function useJapaneseVoice() {
  const [voice, setVoice] = useState(null);
  useEffect(() => {
    const synth = window.speechSynthesis;
    if (!synth) return;
    const find = () => setVoice(synth.getVoices().find(v => /^ja\b/i.test(v.lang)) ?? null);
    find();
    synth.addEventListener?.('voiceschanged', find);
    return () => { synth.removeEventListener?.('voiceschanged', find); synth.cancel(); };
  }, []);
  if (!voice) return null;
  return text => {
    const words = new SpeechSynthesisUtterance(text.replace('～', ''));
    words.voice = voice;
    words.lang = voice.lang;
    words.rate = 0.85;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(words);
  };
}
