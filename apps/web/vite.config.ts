import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  // Vite allows one dev server per cache, so the E2E server has its own.
  cacheDir: process.env.WEB_CACHE_DIR ?? 'node_modules/.vite',
  server: {
    port: Number(process.env.WEB_PORT ?? 5173),
    strictPort: true,
    // The browser sees one origin, as in production, so cookies need no cross-site exceptions.
    proxy: { '/api': process.env.API_URL ?? 'http://127.0.0.1:4000' },
  },
});
