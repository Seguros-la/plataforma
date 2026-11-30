// Inventario canónico de páginas públicas de contenido (03 §8.5).
// La prueba HTML-first parte de acá, no del sitemap ni del directorio `dist`.

import { organizaciones } from './datos.mjs';

/**
 * @returns {{ruta: string, plantilla: 'portada'|'directorio'|'perfil', h1: string}[]}
 */
export function inventario() {
  const paginas = [
    { ruta: '/', plantilla: 'portada', h1: 'Guía Latinoamericana de Seguros' },
    { ruta: '/ar/aseguradoras/', plantilla: 'directorio', h1: 'Aseguradoras de Argentina' },
  ];
  for (const org of organizaciones('ar')) {
    paginas.push({ ruta: `/ar/aseguradoras/${org.slug}/`, plantilla: 'perfil', h1: org.legal_name });
  }
  return paginas;
}
