import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { pwa } from './tools/pwa.js';

// base './' membuat hasil build jalan di GitHub Pages, di subfolder mana pun.
export default defineConfig({
  base: './',
  plugins: [react(), !process.env.VITE_PREVIEW && pwa()],
  // Pratinjau di claude.ai: semua kode dalam satu berkas, tanpa potongan yang dimuat menyusul.
  build: process.env.VITE_PREVIEW ? { rolldownOptions: { output: { codeSplitting: false } } } : { rolldownOptions: { output: { codeSplitting: { groups: [
    // Dipisah supaya perubahan tampilan tidak membuat pengunjung mengunduh ulang semua materi.
    { name: 'pustaka', test: /node_modules/ },
    { name: 'materi', test: /src\/data\/(?!strokes)/ },
  ] } } } },
  test: { include: ['tests/**/*.test.js'] },
});
