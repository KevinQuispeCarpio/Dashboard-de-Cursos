// @ts-check
import { defineConfig } from 'astro/config';
import db from '@astrojs/db';

import node from '@astrojs/node';

// https://astro.build/config
export default defineConfig({
  output: 'server', // Activamos modo servidor para leer cookies y headers
  integrations: [db()],

  adapter: node({
    mode: 'standalone',
  }),
});