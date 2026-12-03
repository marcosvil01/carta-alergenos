import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, existsSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const BIN = fileURLToPath(new URL('../bin/carta-alergenos.js', import.meta.url));
const EJEMPLO = fileURLToPath(new URL('../ejemplo/carta.csv', import.meta.url));
const run = (...a) => spawnSync(process.execPath, [BIN, ...a], { encoding: 'utf8' });

test('genera carta, tabla y QR', () => {
  const out = mkdtempSync(join(tmpdir(), 'carta-'));
  const r = run(EJEMPLO, '--nombre', 'Casa', '--url', 'https://example.com/carta', '--salida', out);
  assert.equal(r.status, 0, r.stderr);
  for (const f of ['index.html', 'alergenos.html', 'qr.svg']) assert.ok(existsSync(join(out, f)), f);
  assert.match(readFileSync(join(out, 'qr.svg'), 'utf8'), /^<svg/);
  assert.match(r.stdout, /11 platos en 3 secciones/);
});

test('con errores no genera nada y sale con código 1', () => {
  const dir = mkdtempSync(join(tmpdir(), 'carta-'));
  const csv = join(dir, 'mala.csv');
  writeFileSync(csv, 'plato;alergenos\nPan;\n');
  const out = join(dir, 'salida');
  const r = run(csv, '--nombre', 'Casa', '--salida', out);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /No se ha generado nada/);
  assert.ok(!existsSync(out));
});

test('opciones no válidas', () => {
  assert.equal(run(EJEMPLO).status, 1); // sin --nombre
  assert.match(run(EJEMPLO, '--nombre', 'a', '--color', 'red').stderr, /--color/);
  assert.match(run(EJEMPLO, '--nombre', 'a', '--url', 'javascript:alert(1)').stderr, /--url/);
  assert.equal(run('--ayuda').status, 0);
});

test('--estilo copia sus letras con su licencia y rechaza estilos inventados', () => {
  const out = mkdtempSync(join(tmpdir(), 'carta-'));
  const r = run(EJEMPLO, '--nombre', 'Casa', '--estilo', 'pizarra', '--salida', out);
  assert.equal(r.status, 0, r.stderr);
  for (const f of ['kalam-400.woff2', 'kalam-700.woff2', 'OFL-kalam.txt']) assert.ok(existsSync(join(out, 'fuentes', f)), f);
  const malo = run(EJEMPLO, '--nombre', 'Casa', '--estilo', 'neon', '--salida', mkdtempSync(join(tmpdir(), 'carta-')));
  assert.equal(malo.status, 1);
  assert.match(malo.stderr, /lata, pizarra, clasica/);
});
