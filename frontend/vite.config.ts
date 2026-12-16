
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const fromSrc = (subpath: string) =>
  fileURLToPath(new URL(`./src/${subpath}`, import.meta.url));

export default defineConfig({
  plugins: [react(),tailwindcss()],
  resolve: {
    alias: {
      '@app': fromSrc('app'),
      '@platform': fromSrc('platform'),
      '@modules': fromSrc('modules'),
      '@shared': fromSrc('shared'),
    },
  },
});