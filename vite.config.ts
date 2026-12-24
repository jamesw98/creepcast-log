import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// relative base so the build works from any folder / GitHub Pages subpath
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { chunkSizeWarningLimit: 1000 },
});
