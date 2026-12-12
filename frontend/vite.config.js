import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// /api עובר לשרת הבקאנד, כך שעוגיית ההתחברות היא באותה כתובת ואין צורך ב-CORS.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: { '/api': 'http://127.0.0.1:3000', '/health': 'http://127.0.0.1:3000' }
  }
});
