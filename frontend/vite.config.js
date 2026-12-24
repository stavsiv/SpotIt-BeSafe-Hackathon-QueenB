import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// /api is proxied to the backend, so the session cookie is same-origin and no CORS is needed.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: { '/api': 'http://127.0.0.1:3000', '/health': 'http://127.0.0.1:3000' }
  }
});
