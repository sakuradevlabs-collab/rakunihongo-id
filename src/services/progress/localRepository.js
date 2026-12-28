import { freshProgress, parseProgress } from '../../domain/progress.js';

const KEY = 'raku-progress-v1';

// store = window.localStorage, atau pengganti saat pengujian.
export function createLocalRepository(store, events = globalThis) {
  return {
    async load() {
      let raw = null;
      try { raw = store.getItem(KEY); } catch { return freshProgress(); }
      if (raw === null) return freshProgress();
      let parsed = null;
      try { parsed = parseProgress(JSON.parse(raw)); } catch { /* bukan JSON */ }
      if (parsed) return parsed;
      // Data tidak terbaca: simpan salinannya, jangan langsung ditimpa.
      try { store.setItem(`${KEY}-rusak`, raw); } catch { /* penyimpanan penuh atau diblokir */ }
      return freshProgress();
    },
    async save(progress) {
      store.setItem(KEY, JSON.stringify(progress));
    },
    // Memberi tahu saat tab lain mengubah progres.
    subscribe(onChange) {
      const listener = e => { if (e.key === KEY || e.key === null) onChange(); };
      events.addEventListener?.('storage', listener);
      return () => events.removeEventListener?.('storage', listener);
    },
  };
}
