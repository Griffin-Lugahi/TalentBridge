import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Forward /api requests to Express, so no CORS setup is needed in development
  server: { proxy: { '/api': 'http://localhost:4000' } },
});
