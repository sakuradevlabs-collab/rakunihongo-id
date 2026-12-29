// Pemasangan situs sebagai aplikasi. Chrome dan Edge memberi tahu lewat beforeinstallprompt, Safari tidak.
const listeners = new Set();
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
let state = { installed: standalone(), canPrompt: false };
let prompt = null;
const set = next => { state = { ...state, ...next }; listeners.forEach(f => f()); };

export const installStore = {
  subscribe(f) { listeners.add(f); return () => listeners.delete(f); },
  get: () => state,
  async ask() {
    const asked = prompt;
    prompt = null; // satu undangan hanya bisa dipakai sekali
    set({ canPrompt: false });
    if (asked) await asked.prompt();
  },
};

export function startApp() {
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt = e; set({ canPrompt: true }); });
  addEventListener('appinstalled', () => { prompt = null; set({ installed: true, canPrompt: false }); });
  if (!import.meta.env.PROD || import.meta.env.VITE_PREVIEW) return;
  // Tanpa service worker situs tetap jalan, hanya tidak bisa dibuka tanpa internet.
  navigator.serviceWorker?.register('./sw.js').catch(() => {});
  // Meminta browser tidak menghapus progres saat ruang penyimpanan penuh.
  if (state.installed) navigator.storage?.persist?.().catch(() => {});
}
