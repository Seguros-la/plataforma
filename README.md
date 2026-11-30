# plataforma

Código de la **Guía Latinoamericana de Seguros** (seguros.la): directorio, necesidades y catálogo de productos de seguros de América Latina, empezando por Argentina, operado por agentes de IA con fuentes verificables.

**Estado:** arquitectura aprobada; implementación de los entregables E0 a E7 en curso. Ver [`Seguros-la/conocimiento`](https://github.com/Seguros-la/conocimiento) y las reglas para agentes en [`AGENTS.md`](AGENTS.md).

## Comandos

Requiere Node 26 (`.nvmrc`).

| Comando | Qué hace |
|---|---|
| `npm ci` | Instala dependencias |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Genera el sitio estático en `dist/` |
| `npm test` | Prueba HTML-first sobre `dist/` y controles de datos |
| `npm run ci` | Build + pruebas, como en CI |
| `BASE_URL=https://… npm test` | Prueba HTML-first contra un staging |

`DATOS_DIR` apunta a otra carpeta de datos (por defecto, `fixtures/datos`, sintéticos).

## Estructura

- `src/pages/`: plantillas (portada, directorio y perfil de organización).
- `src/lib/datos.mjs`: carga y control mínimo de los JSON (los validadores completos son de E2).
- `src/lib/inventario.mjs`: inventario canónico de páginas; la prueba HTML-first parte de acá.
- `src/lib/sitio.mjs`: origen canónico, política de indexación (`noindex` hasta E8) y umbrales de texto.
- `fixtures/`: datos inventados para CI. Nunca datos reales.
- `tests/`: pruebas con `node:test`, cliente HTTP sin JS y `node-html-parser`.
