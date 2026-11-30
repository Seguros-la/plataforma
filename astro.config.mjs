// Salida estática (ADR-002): el HTML completo existe antes de cualquier request.
import { defineConfig } from 'astro/config';
import { SITIO } from './src/lib/sitio.mjs';

export default defineConfig({
  site: SITIO,
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
});
