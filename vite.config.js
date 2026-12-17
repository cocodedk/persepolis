import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import stylex from '@stylexjs/unplugin';

// Stamped by the release workflow; local builds show 'dev'.
process.env.VITE_APP_VERSION ??= 'dev';

const vendor = (p) => fileURLToPath(new URL(`./vendor/${p}`, import.meta.url));

export default defineConfig({
  plugins: [stylex.vite()],
  resolve: {
    alias: [
      { find: /^three$/, replacement: vendor('three.module.js') },
      { find: /^three\/addons\/(.*)$/, replacement: vendor('addons/$1') },
    ],
  },
  server: { host: '127.0.0.1', port: 4173, strictPort: true },
});
