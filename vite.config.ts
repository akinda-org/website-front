import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [
    react({
      // babel: {
      //   plugins: [
      //     [
      //       '@locator/babel-jsx',
      //       {
      //         env: 'development',
      //       },
      //     ],
      //   ],
      // },
    }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
});
