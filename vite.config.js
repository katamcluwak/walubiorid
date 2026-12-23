import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  server: {
    port: 3000,
    host: true,
    watch: {
      ignored: ['**/server/**', '**/graphify-out/**', '**/.git/**']
    },
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        secure: false
      },
      '/uploads': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        secure: false
      },
      '/berita': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        secure: false
      },
      '/warta': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        secure: false
      },
      '/buku-acara-waisak': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        secure: false
      },
      '/sitemap.xml': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        secure: false
      },
      '/robots.txt': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        secure: false
      }
    }
  },
  preview: {
    port: 5173,
    host: true,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        secure: false
      },
      '/uploads': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        secure: false
      },
      '/berita': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        secure: false
      },
      '/warta': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        secure: false
      },
      '/buku-acara-waisak': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        secure: false
      },
      '/sitemap.xml': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        secure: false
      },
      '/robots.txt': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        secure: false
      }
    }
  },
  build: {
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/pdfjs-dist') || id.includes('node_modules/react-pageflip') || id.includes('node_modules/page-flip')) {
            return 'vendor-pdf-flipbook';
          }
          if (id.includes('node_modules/xlsx')) {
            return 'vendor-xlsx';
          }
          if (id.includes('node_modules/lucide-react')) {
            return 'vendor-icons';
          }
          if (id.includes('node_modules/react') || id.includes('node_modules/react-dom') || id.includes('node_modules/scheduler')) {
            return 'vendor-react';
          }
          if (id.includes('src/data/walubiData')) {
            return 'data-walubi';
          }
          if (id.includes('src/data/youtubeVideosData') || id.includes('src/data/indonesiaMapData')) {
            return 'data-media-map';
          }
        }
      }
    }
  }
});
