import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://am-engineering.ci',
  devToolbar: { enabled: false },
  vite: {
    build: { chunkSizeWarningLimit: 1200 },
  },
});
