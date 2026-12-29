import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' membuat hasil build jalan di GitHub Pages, di subfolder mana pun.
export default defineConfig({
  base: './',
  plugins: [react()],
  // Pratinjau di claude.ai: semua kode dalam satu berkas, tanpa potongan yang dimuat menyusul.
  build: process.env.VITE_PREVIEW ? { rolldownOptions: { output: { codeSplitting: false } } } : { rolldownOptions: { output: { codeSplitting: { groups: [
    // Dipisah supaya perubahan tampilan tidak membuat pengunjung mengunduh ulang semua materi.
    { name: 'pustaka', test: /node_modules/ },
    { name: 'materi', test: /src\/data\/(?!strokes)/ },
  ] } } } },
  test: { include: ['tests/**/*.test.js'] },
});
