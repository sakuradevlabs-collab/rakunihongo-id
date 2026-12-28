import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' membuat hasil build jalan di GitHub Pages, di subfolder mana pun.
export default defineConfig({
  base: './',
  plugins: [react()],
  test: { include: ['tests/**/*.test.js'] },
});
