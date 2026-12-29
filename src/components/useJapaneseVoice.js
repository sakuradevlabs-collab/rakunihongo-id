import { useSpeech } from './useSpeech.js';

// Untuk tombol suara satu kata. Mengembalikan null bila tidak ada suara Jepang, supaya tombolnya tidak ditampilkan.
export function useJapaneseVoice() {
  const { ready, play } = useSpeech();
  return ready ? text => play([{ text }], 0.85) : null;
}
