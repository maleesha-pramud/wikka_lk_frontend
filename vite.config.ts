import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from "path"

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss()
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8080/wikka_lk/api',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
        // This ensures that cookies sent by the backend (e.g., with Path=/wikka_lk) 
        // are rewritten to Path=/ so the browser accepts and stores them.
        cookiePathRewrite: {
          '*': '/',
        },
      },
    },
  },
  build: {
    chunkSizeWarningLimit: 1600,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            return 'vendor';
          }
        }
      }
    }
  },
})
