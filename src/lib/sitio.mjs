// Constantes del sitio compartidas por Astro y por las pruebas.

/** Origen canónico. Los canonicals son absolutos y en HTTPS (03 §8.2). */
export const SITIO = 'https://seguros.la';

/**
 * E8 (lanzamiento e indexación) no está autorizado (D-003): toda página sale
 * con `noindex`. Habilitar la indexación es una decisión de Rik, no un flag
 * que se cambia en un PR de código.
 */
export const INDEXABLE = false;

/** Texto mínimo de `<main>` por plantilla (03 §8.5). Provisorio hasta E4. */
export const TEXTO_MINIMO = {
  portada: 120,
  directorio: 80,
  perfil: 150,
};
