import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';
import fs from 'fs';

const MIME_MAP: Record<string, string> = {
  '.mp4': 'video/mp4',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.vtt': 'text/vtt; charset=utf-8',
  '.srt': 'text/plain; charset=utf-8',
  '.pdf': 'application/pdf',
  '.mp3': 'audio/mpeg',
};

/** Dev-only middleware so local admin review can stream exported Daroga videos/PDFs without bundling them into dist/. */
function darogaLocalMediaPlugin(): Plugin {
  const mediaRoot = path.resolve(__dirname, 'ai-class-factory/exports/BIHAR_DAROGA');
  return {
    name: 'daroga-local-media-preview',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__daroga_media__', (req, res, next) => {
        const cleanUrl = decodeURIComponent((req.url || '').split('?')[0]);
        const target = path.resolve(mediaRoot, '.' + cleanUrl);
        if (!target.startsWith(mediaRoot + path.sep) || !fs.existsSync(target) || fs.statSync(target).isDirectory()) {
          next();
          return;
        }
        const stat = fs.statSync(target);
        const ext = path.extname(target).toLowerCase();
        const contentType = MIME_MAP[ext] || 'application/octet-stream';
        const range = req.headers.range;
        if (range && ext === '.mp4') {
          const match = /bytes=(\d+)-(\d*)/.exec(range);
          if (match) {
            const start = Number(match[1]);
            const end = match[2] ? Math.min(Number(match[2]), stat.size - 1) : stat.size - 1;
            res.writeHead(206, {
              'Content-Range': `bytes ${start}-${end}/${stat.size}`,
              'Accept-Ranges': 'bytes',
              'Content-Length': end - start + 1,
              'Content-Type': contentType,
            });
            fs.createReadStream(target, { start, end }).pipe(res);
            return;
          }
        }
        res.writeHead(200, {
          'Content-Type': contentType,
          'Content-Length': stat.size,
          'Accept-Ranges': 'bytes',
        });
        fs.createReadStream(target).pipe(res);
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), darogaLocalMediaPlugin()],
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
