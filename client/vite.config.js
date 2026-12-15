import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: { port: 5173, proxy: { '/api': 'http://localhost:4000' } }, // so the client can call /api without CORS
  test: { environment: 'jsdom', setupFiles: './src/setupTests.js', globals: true },
});
