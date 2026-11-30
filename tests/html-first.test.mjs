// Prueba HTML-first (03 §8.5, [OBL]).
//
// Cliente HTTP sin motor de JavaScript + parser de HTML. Recorre el
// inventario canónico y afirma sobre la respuesta cruda, sin ejecutar scripts.
//
// Local / CI: `npm run build && npm test` (levanta un servidor sobre `dist/`).
// Staging:    `BASE_URL=https://… npm test` (no levanta servidor).

import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { parse } from 'node-html-parser';
import { inventario } from '../src/lib/inventario.mjs';
import { SITIO, INDEXABLE, TEXTO_MINIMO } from '../src/lib/sitio.mjs';
import { iniciarServidor } from './servidor.mjs';

/** Umbral local de regresión: JS por página ≤15 KB (03 §8.5, "Peso"). */
const JS_MAXIMO = 15 * 1024;

let base;
let cerrar = async () => {};

before(async () => {
  if (process.env.BASE_URL) {
    base = process.env.BASE_URL.replace(/\/+$/, '');
  } else {
    ({ base, cerrar } = await iniciarServidor(new URL('../dist/', import.meta.url).pathname));
  }
});
after(() => cerrar());

async function pedir(ruta) {
  const res = await fetch(base + ruta, { redirect: 'manual' });
  return { res, cuerpo: await res.text() };
}

const texto = (nodo) => (nodo?.textContent ?? '').replace(/\s+/g, ' ').trim();

for (const pagina of inventario()) {
  describe(`${pagina.ruta} (${pagina.plantilla})`, () => {
    let res;
    let doc;
    before(async () => {
      let cuerpo;
      ({ res, cuerpo } = await pedir(pagina.ruta));
      doc = parse(cuerpo, { comment: false, blockTextElements: { script: true, style: true, noscript: true } });
    });

    test('responde 200 con HTML', () => {
      assert.equal(res.status, 200);
      assert.match(res.headers.get('content-type') ?? '', /text\/html/);
    });

    test('tiene <title> y meta description', () => {
      assert.ok(texto(doc.querySelector('head > title')).length > 0, 'falta <title>');
      const desc = doc.querySelector('meta[name="description"]')?.getAttribute('content') ?? '';
      assert.ok(desc.trim().length > 0, 'falta meta description');
    });

    test('tiene un único <h1> con el nombre de la entidad', () => {
      const h1s = doc.querySelectorAll('h1');
      assert.equal(h1s.length, 1);
      assert.equal(texto(h1s[0]), pagina.h1);
    });

    test('<main> tiene texto suficiente sin depender de <noscript>', () => {
      const main = doc.querySelector('main');
      assert.ok(main, 'falta <main>');
      assert.equal(main.querySelectorAll('noscript').length, 0, 'contenido delegado a <noscript>');
      const minimo = TEXTO_MINIMO[pagina.plantilla];
      const largo = texto(main).length;
      assert.ok(largo >= minimo, `texto de <main>: ${largo} < ${minimo}`);
    });

    test('tiene enlaces internos rastreables', () => {
      const internos = doc
        .querySelectorAll('a[href]')
        .map((a) => a.getAttribute('href'))
        .filter((h) => h.startsWith('/') && !h.startsWith('//'));
      assert.ok(internos.length > 0, 'sin enlaces internos');
    });

    test('canonical absoluto, HTTPS y autorreferencial', () => {
      const links = doc.querySelectorAll('link[rel="canonical"]');
      assert.equal(links.length, 1);
      assert.equal(links[0].getAttribute('href'), new URL(pagina.ruta, SITIO).href);
    });

    test('robots según la política de indexación', () => {
      const robots = doc.querySelector('meta[name="robots"]')?.getAttribute('content') ?? '';
      if (INDEXABLE) assert.doesNotMatch(robots, /noindex/);
      else assert.match(robots, /noindex/, 'E8 no autorizado: toda página lleva noindex');
    });

    test(`JS total ≤ ${JS_MAXIMO} bytes`, async () => {
      let bytes = 0;
      for (const s of doc.querySelectorAll('script')) {
        const tipo = s.getAttribute('type') ?? '';
        if (tipo === 'application/ld+json') continue;
        const src = s.getAttribute('src');
        if (src) bytes += (await pedir(new URL(src, base + pagina.ruta).pathname)).cuerpo.length;
        else bytes += s.textContent.length;
      }
      assert.ok(bytes <= JS_MAXIMO, `JS: ${bytes} bytes`);
    });
  });
}

describe('sitio', () => {
  test('los enlaces internos del inventario llevan a páginas 200', async () => {
    const destinos = new Set();
    for (const { ruta } of inventario()) {
      const doc = parse((await pedir(ruta)).cuerpo);
      for (const a of doc.querySelectorAll('a[href]')) {
        const h = a.getAttribute('href');
        if (h.startsWith('/') && !h.startsWith('//')) destinos.add(h);
      }
    }
    for (const d of destinos) assert.equal((await pedir(d)).res.status, 200, `enlace roto: ${d}`);
  });

  test('ninguna página del inventario queda huérfana', async () => {
    const enlazadas = new Set();
    for (const { ruta } of inventario()) {
      const doc = parse((await pedir(ruta)).cuerpo);
      for (const a of doc.querySelectorAll('a[href]')) enlazadas.add(a.getAttribute('href'));
    }
    for (const { ruta } of inventario()) {
      if (ruta !== '/') assert.ok(enlazadas.has(ruta), `huérfana: ${ruta}`);
    }
  });

  test('una ruta inexistente devuelve 404', async () => {
    assert.equal((await pedir('/ar/aseguradoras/no-existe/')).res.status, 404);
  });

  test('robots.txt no bloquea páginas con noindex', async () => {
    const { res, cuerpo } = await pedir('/robots.txt');
    assert.equal(res.status, 200);
    const bloqueos = cuerpo
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => /^disallow\s*:/i.test(l))
      .map((l) => l.split(':')[1].trim())
      .filter(Boolean);
    for (const { ruta } of inventario()) {
      for (const b of bloqueos) assert.ok(!ruta.startsWith(b), `${ruta} bloqueada por Disallow: ${b}`);
    }
  });
});
