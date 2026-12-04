import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

// BASE_PATH is set by the GitHub Pages workflow (e.g. "/portfolio/").
export default defineConfig({
  plugins: [react()],
  base: process.env.BASE_PATH ?? '/',
  build: {
    chunkSizeWarningLimit: 700, // three.js is lazy-loaded after first paint
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        docutrail: resolve(__dirname, 'blog/docutrail/index.html'),
      },
    },
  },
});
