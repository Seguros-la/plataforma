// Control mínimo de datos de E1 (los validadores completos son de E2).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validarOrganizacion, organizaciones } from '../src/lib/datos.mjs';

const valida = {
  id: '01JD0000000000000000000009',
  slug: 'ejemplo',
  legal_name: 'Ejemplo S.A.',
  trade_names: [],
  jurisdictions: ['AR'],
  official_domains: ['ejemplo.example.org'],
  legal_form: 'Sociedad anónima',
  status: 'activa',
  synthetic: true,
};

test('los fixtures cargan y son sintéticos', () => {
  const orgs = organizaciones('ar');
  assert.ok(orgs.length >= 1);
  assert.ok(orgs.every((o) => o.synthetic === true));
});

test('acepta una organización válida', () => {
  assert.doesNotThrow(() => validarOrganizacion(valida, 't'));
});

const rechazos = {
  'campo desconocido': { ...valida, html: '<b>x</b>' },
  'falta un campo': (({ legal_form, ...r }) => r)(valida),
  'id que no es ULID': { ...valida, id: '123' },
  'slug con mayúsculas': { ...valida, slug: 'Ejemplo' },
  'slug con barra': { ...valida, slug: 'a/b' },
  'texto con caracteres de control': { ...valida, legal_name: 'Ejemplo\u0000S.A.' },
  'texto demasiado largo': { ...valida, legal_name: 'x'.repeat(201) },
  'dominio con esquema': { ...valida, official_domains: ['https://ejemplo.org'] },
  'jurisdicción inválida': { ...valida, jurisdictions: ['ARG'] },
  'estado desconocido': { ...valida, status: 'verificada' },
  'dato no marcado como sintético': { ...valida, synthetic: false },
};

for (const [caso, org] of Object.entries(rechazos)) {
  test(`rechaza: ${caso}`, () => {
    assert.throws(() => validarOrganizacion(org, 't'));
  });
}
