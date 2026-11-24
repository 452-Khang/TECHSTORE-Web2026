import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const target = env.API_PROXY_TARGET || 'http://localhost:5292';
  const proxy = {
    '/api': {
      target,
      changeOrigin: true,
    },
    '/images': { target, changeOrigin: true },
    '/uploads': { target, changeOrigin: true },
  };

  return {
    // Keep Vite's CSS minifier for the migration: an extra optimization pass
    // can rewrite 3D animation transforms and change text/image rasterization.
    plugins: [react(), tailwindcss({ optimize: false })],
    server: { proxy },
    preview: { proxy },
  };
});
