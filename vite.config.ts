import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // heatmap.js 2.0.5 do npm tem bug fatal em browsers modernos
      // (ImageData.data read-only); o fork @mars3d é o build corrigido.
      'heatmap.js': '@mars3d/heatmap.js',
    },
  },
  server: {
    port: 5173,
    host: true,
  },
});
