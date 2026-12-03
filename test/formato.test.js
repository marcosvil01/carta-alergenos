import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, writeFileSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { leerCarta, ErrorCarta } from '../src/carta.js';
import { ALERGENOS } from '../src/alergenos.js';
import { leerCartaJSON, cartaAJSON, FORMATO } from '../src/formato.js';

const EJEMPLO = fileURLToPath(new URL('../ejemplo/carta.csv', import.meta.url));
const BIN = fileURLToPath(new URL('../bin/carta-alergenos.js', import.meta.url));
const sinLinea = (c) => c.secciones.map((s) => ({ nombre: s.nombre, platos: s.platos.map(({ linea, donde, ...p }) => p) }));
const errores = (d) => {
  try { leerCartaJSON(d); } catch (e) { if (e instanceof ErrorCarta) return e.errores.join('\n'); throw e; }
  assert.fail('debería fallar');
};
const plato = (p) => ({ formato: FORMATO, secciones: [{ nombre: 'S', platos: [p] }] });

test('formato común: CSV → JSON → carta da lo mismo', () => {
  const carta = leerCarta(readFileSync(EJEMPLO, 'utf8'));
  const menu = leerCarta('seccion;plato;alergenos\nPrimeros;Sopa;apio\n');
  const json = cartaAJSON(carta, { nombre: 'Casa', subtitulo: 'Sub', menuDia: { carta: menu, precio: 12.5, incluye: 'Pan' } });
  assert.equal(json.formato, FORMATO);
  const vuelta = leerCartaJSON(JSON.stringify(json));
  assert.deepEqual(sinLinea(vuelta.carta), sinLinea(carta));
  assert.deepEqual(sinLinea(vuelta.menuDia.carta), sinLinea(menu));
  assert.equal(vuelta.menuDia.precio, 12.5);
  assert.deepEqual(vuelta.local, { nombre: 'Casa', subtitulo: 'Sub' });
});

test('SEGURIDAD: el JSON es igual de estricto que el CSV', () => {
  assert.match(errores(plato({ nombre: 'Pan' })), /alergenos: falta/); // sin alérgenos declarados
  assert.match(errores(plato({ nombre: 'Pan', alergenos: ['marisco'] })), /«marisco» no es uno de los 14/);
  assert.match(errores(plato({ nombre: 'Pan', alergenos: 'gluten' })), /lista/);
  assert.match(errores(plato({ nombre: 'Pan', alergenos: [], foto: '../secreto.jpg' })), /foto/);
  assert.match(errores(plato({ nombre: 'Pan', alergenos: [], precio: -1 })), /precio/);
  assert.match(errores(plato({ alergenos: [] })), /nombre: falta/);
  assert.match(errores({ formato: 'carta-alergenos/2', secciones: [] }), /no lo entiende/);
  assert.match(errores('{roto'), /no se puede leer/);
  // lista vacía = declarado sin alérgenos; repetidos fuera, orden oficial, trazas sin duplicar
  const p = leerCartaJSON(plato({ nombre: 'Pan', alergenos: ['leche', 'gluten', 'leche'], trazas: ['gluten', 'soja'], extra: 'se ignora' })).carta.secciones[0].platos[0];
  assert.deepEqual(p.alergenos, ['gluten', 'leche']);
  assert.deepEqual(p.trazas, ['soja']);
  assert.deepEqual(leerCartaJSON(plato({ nombre: 'Agua', alergenos: [] })).carta.secciones[0].platos[0].alergenos, []);
});

test('el esquema publicado cuadra con los 14 alérgenos', () => {
  const s = JSON.parse(readFileSync(new URL('../formato/carta-1.schema.json', import.meta.url), 'utf8'));
  assert.equal(s.properties.formato.const, FORMATO);
  assert.deepEqual(s.$defs.plato.properties.alergenos.items.enum, ALERGENOS.map((a) => a.id));
  assert.deepEqual(s.$defs.plato.required, ['nombre', 'alergenos']);
});

test('CLI: lee JSON con su nombre y menú, y escribe carta.json', () => {
  const dir = mkdtempSync(join(tmpdir(), 'carta-'));
  const entrada = join(dir, 'carta.json');
  writeFileSync(entrada, JSON.stringify({
    formato: FORMATO, local: { nombre: 'Bar JSON' },
    secciones: [{ nombre: 'Tapas', platos: [{ nombre: 'Olivas', alergenos: [] }] }],
    menuDia: { precio: 11, incluye: 'Pan', secciones: [{ nombre: 'Primeros', platos: [{ nombre: 'Sopa', alergenos: ['apio'] }] }] },
  }));
  const out = join(dir, 'salida');
  const r = spawnSync(process.execPath, [BIN, entrada, '--salida', out], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  const html = readFileSync(join(out, 'index.html'), 'utf8');
  assert.match(html, /Bar JSON/);
  assert.match(html, /11 €/);
  const json = JSON.parse(readFileSync(join(out, 'carta.json'), 'utf8'));
  assert.equal(json.menuDia.secciones[0].platos[0].nombre, 'Sopa');
  // JSON con errores: no se genera nada
  writeFileSync(entrada, JSON.stringify(plato({ nombre: 'Pan' })));
  const out2 = join(dir, 'salida2');
  const mal = spawnSync(process.execPath, [BIN, entrada, '--nombre', 'X', '--salida', out2], { encoding: 'utf8' });
  assert.equal(mal.status, 1);
  assert.ok(!existsSync(out2));
});
