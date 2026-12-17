import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  define: {
    'process.env.NODE_ENV': JSON.stringify('production'),
  },
  build: {
    outDir: 'wp-plugin/iris-clinic-app/assets',
    emptyOutDir: true,
    cssCodeSplit: false,
    rollupOptions: {
      input: 'src/wp-entry.jsx',
      output: {
        format: 'iife',
        name: 'IrisClinicAppWP',
        entryFileNames: 'iris-app.js',
        assetFileNames: (assetInfo) => {
          if (assetInfo.name && assetInfo.name.endsWith('.css')) {
            return 'iris-app.css';
          }
          return '[name][extname]';
        },
      },
    },
  },
});

