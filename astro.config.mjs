import { readdir, unlink } from 'node:fs/promises';
import { join } from 'node:path';
import { defineConfig } from 'astro/config';
// https://astro.build/config
// Acceso de red: loopback (127.0.0.1) por defecto. Para LAN explícita usar
// `npm run dev -- --host` (o `npm run preview -- --host`) — decisión consciente
// y documentada, no exposición implícita del entorno de desarrollo.
export default defineConfig({
  // El comando público tiene un destino seguro por defecto; --outDir sigue siendo una única opción del CLI.
  outDir: process.env.PUBLIC_MCS_PUBLICO === '1' ? './tmp/publico' : './dist',
  output: 'static',
  integrations: [{
    name: 'mcs-archivos-publicables',
    hooks: {
      // Finder crea estos archivos también dentro de public/. Astro ya ha copiado los medios al destino elegido.
      'astro:build:done': async ({ dir }) => {
        const entries = await readdir(dir, { recursive: true, withFileTypes: true });
        for (const entry of entries) {
          if (entry.isFile() && entry.name === '.DS_Store') await unlink(join(entry.parentPath, entry.name));
        }
      }
    }
  }],
  trailingSlash: 'always',
  server: {
    port: 4321
  },
  preview: {
    port: 4321
  },
  build: {
    format: 'directory'
  }
});
