import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        // ASCII-safe hashed asset names so logos with Arabic characters or spaces never break on any host/CDN
        assetFileNames: 'assets/solivar-[hash][extname]',
      },
    },
  },
});
