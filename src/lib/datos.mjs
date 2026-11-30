// Carga de datos canónicos (JSON) para el build.
//
// En E1 sólo existen fixtures sintéticos de organizaciones. Este control es
// mínimo y estricto (03 §6.1): campos conocidos, tipos, límites de largo y
// formatos. Los esquemas completos y los validadores son de E2 y reemplazan
// esta función.

import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

/**
 * Carpeta de datos, relativa a la raíz del repo (los scripts de npm corren
 * desde ahí). Por defecto, los fixtures sintéticos. No se usa
 * `import.meta.url` porque Astro reubica los módulos al empaquetar.
 */
export const DIR_DATOS = resolve(process.cwd(), process.env.DATOS_DIR ?? 'fixtures/datos');

const ULID = /^[0-9A-HJKMNP-TV-Z]{26}$/;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DOMINIO = /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;
const JURISDICCION = /^[A-Z]{2}$/;
const ESTADOS = new Set(['activa', 'inactiva']);

const CAMPOS_ORG = {
  id: (v) => typeof v === 'string' && ULID.test(v),
  slug: (v) => typeof v === 'string' && v.length <= 80 && SLUG.test(v),
  legal_name: (v) => texto(v, 200),
  trade_names: (v) => Array.isArray(v) && v.length <= 10 && v.every((t) => texto(t, 120)),
  jurisdictions: (v) =>
    Array.isArray(v) && v.length >= 1 && v.every((j) => typeof j === 'string' && JURISDICCION.test(j)),
  official_domains: (v) =>
    Array.isArray(v) && v.length <= 5 && v.every((d) => typeof d === 'string' && DOMINIO.test(d)),
  legal_form: (v) => texto(v, 80),
  status: (v) => ESTADOS.has(v),
  synthetic: (v) => v === true,
};

function texto(v, max) {
  // Sin caracteres de control; el escape de HTML lo hace Astro al renderizar.
  return typeof v === 'string' && v.trim().length > 0 && v.length <= max && !/[\u0000-\u001f\u007f]/.test(v);
}

/** Valida una organización y devuelve una copia congelada. Lanza si no cumple. */
export function validarOrganizacion(org, origen) {
  if (org === null || typeof org !== 'object' || Array.isArray(org)) {
    throw new Error(`${origen}: no es un objeto`);
  }
  for (const clave of Object.keys(org)) {
    if (!(clave in CAMPOS_ORG)) throw new Error(`${origen}: campo desconocido "${clave}"`);
  }
  for (const [clave, valido] of Object.entries(CAMPOS_ORG)) {
    if (!(clave in org)) throw new Error(`${origen}: falta "${clave}"`);
    if (!valido(org[clave])) throw new Error(`${origen}: valor inválido en "${clave}"`);
  }
  return Object.freeze({ ...org });
}

/** Organizaciones de una jurisdicción, ordenadas por nombre legal. */
export function organizaciones(jurisdiccion = 'ar') {
  const dir = join(DIR_DATOS, jurisdiccion, 'organizaciones');
  const lista = readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .map((f) => validarOrganizacion(JSON.parse(readFileSync(join(dir, f), 'utf8')), f));

  const ids = new Set();
  const slugs = new Set();
  for (const o of lista) {
    if (ids.has(o.id)) throw new Error(`id duplicado: ${o.id}`);
    if (slugs.has(o.slug)) throw new Error(`slug duplicado en ${jurisdiccion}: ${o.slug}`);
    ids.add(o.id);
    slugs.add(o.slug);
  }
  return lista.sort((a, b) => a.legal_name.localeCompare(b.legal_name, 'es'));
}
