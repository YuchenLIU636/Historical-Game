import { defineConfig } from 'vite';

export default defineConfig({
  base: '/historical-game/',
  server: {
    // The workspace path contains a colon, which Vite's strict filesystem
    // check rejects. The dev server is loopback-only via scripts/dev.js.
    fs: { strict: false },
  },
});
