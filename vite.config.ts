import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      output: {
        manualChunks(id) {
          const normalized = id.replace(/\\/g, '/');
          if (normalized.includes('/node_modules/')) {
            if (normalized.includes('/recharts/') || normalized.includes('/d3-')) return 'charts';
            if (normalized.includes('/lucide-react/')) return 'icons';
            if (
              normalized.includes('/react/') ||
              normalized.includes('/react-dom/') ||
              normalized.includes('/react-router')
            ) {
              return 'vendor';
            }
          }
          if (normalized.includes('/src/data/questions/expansion/')) return 'questions-expansion';
          if (normalized.includes('/src/data/questions/')) return 'questions-core';
          return undefined;
        },
      },
    },
  },
});
