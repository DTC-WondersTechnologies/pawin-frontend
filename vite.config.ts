import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import { ViteImageOptimizer } from 'vite-plugin-image-optimizer';

export default defineConfig(({ mode }) => {
  
    const env = loadEnv(mode, '.', '');
    return {
      base: '/',
      plugins: [
        ViteImageOptimizer({
          png: {
            quality: 80,
          },
          jpg: {
            quality: 80,
          },
          webp: {
            lossless: false,
          },
        }),
      ],
      resolve: {
        alias: {
          '@': path.resolve(__dirname, './src'),
        }
      },
      build: {
        assetsInlineLimit: 4096, // 4kb
      },
      server: {
        proxy: {
          '/api': {
            target: 'http://localhost:8000',
            changeOrigin: true,
            rewrite: (path) => path.replace(/^\/api/, ''),
          },
        },
      },
    };
});
