import { test } from 'node:test';
import assert from 'node:assert/strict';
import { leerCSV, detectarSeparador } from '../src/csv.js';
import { leerCarta, ErrorCarta } from '../src/carta.js';
import { ALERGENOS, idAlergeno } from '../src/alergenos.js';

const errores = (texto) => {
  try { leerCarta(texto); } catch (e) { if (e instanceof ErrorCarta) return e.errores; throw e; }
  assert.fail('debería fallar');
};

test('14 alérgenos oficiales, ids únicos', () => {
  assert.equal(ALERGENOS.length, 14);
  assert.equal(new Set(ALERGENOS.map((a) => a.id)).size, 14);
});

test('alias y tildes', () => {
  assert.equal(idAlergeno('Sésamo'), 'sesamo');
  assert.equal(idAlergeno('LACTOSA'), 'leche');
  assert.equal(idAlergeno('frutos secos'), 'frutos-cascara');
  assert.equal(idAlergeno('Crustaceos'), 'crustaceos');
  assert.equal(idAlergeno('marisco'), null);
});

test('CSV: separador, comillas, saltos de línea y CRLF', () => {
  assert.equal(detectarSeparador('a;b;c\n1;2;3'), ';');
  assert.equal(detectarSeparador('a,b\n1,2'), ',');
  const f = leerCSV('plato;desc\r\n"Tortilla; con ""cebolla""";"línea 1\nlínea 2"\r\nPan;x\r\n');
  assert.deepEqual(f.map((x) => x.celdas), [['plato', 'desc'], ['Tortilla; con "cebolla"', 'línea 1\nlínea 2'], ['Pan', 'x']]);
  assert.deepEqual(f.map((x) => x.linea), [1, 2, 4]);
  assert.throws(() => leerCSV('a;"b\n'), /comillas sin cerrar/);
});

test('carta válida: secciones, precios, orden oficial, trazas sin duplicar', () => {
  const c = leerCarta('﻿Sección;Plato;Descripción;Precio;Alérgenos;Trazas\n' +
    'Entrantes;Croquetas;De jamón;8,50 €;leche, gluten y huevo;soja / leche\n' +
    ';Patatas bravas;;6;ninguno;\n' +
    'Postres;Flan;;4.5;Huevos+Leche;frutos secos\n');
  assert.equal(c.secciones.length, 2);
  const [croq, bravas] = c.secciones[0].platos;
  assert.deepEqual(croq.alergenos, ['gluten', 'huevos', 'leche']);
  assert.deepEqual(croq.trazas, ['soja']);
  assert.equal(croq.precio, 8.5);
  assert.deepEqual(bravas.alergenos, []);
  assert.equal(c.secciones[1].platos[0].precio, 4.5);
});

test('SEGURIDAD: alérgenos vacíos no se aceptan nunca', () => {
  const e = errores('plato;alergenos\nCroquetas;\nPan;gluten\n');
  assert.equal(e.length, 1);
  assert.match(e[0], /Línea 2 \(«Croquetas»\).*ninguno/);
});

test('SEGURIDAD: alérgeno desconocido o ambiguo es error', () => {
  const e = errores('plato;alergenos\nPaella;marisco\nTarta;frutos rojos, leche\nSopa;glutem\n');
  assert.equal(e.length, 3);
  assert.match(e[0], /crustáceos.*moluscos/);
  assert.match(e[2], /«glutem»/);
});

test('SEGURIDAD: faltan columnas obligatorias', () => {
  assert.match(errores('plato;precio\nPan;1\n')[0], /alergenos/);
  assert.match(errores('nombre;contiene\n')[0], /no tiene platos/);
});

test('errores: precio, nombre, codificación', () => {
  assert.equal(errores('plato;alergenos;precio\nPan;gluten;doce\n;ninguno;1\n').length, 2);
  assert.match(errores('plato;alergenos\nPan;gluten�\n')[0], /UTF-8/);
});

test('se juntan todos los errores, no solo el primero', () => {
  assert.equal(errores('plato;alergenos\nA;\nB;xx\nC;\n').length, 3);
});

test('SEGURIDAD: columna foto solo admite imágenes junto al CSV o https', () => {
  const con = (f) => leerCarta(`plato;alergenos;foto\nPan;gluten;${f}\n`).secciones[0].platos[0].foto;
  assert.equal(con('fotos/pan.webp'), 'fotos/pan.webp');
  assert.equal(con('fotos\\pan.jpg'), 'fotos/pan.jpg');
  assert.equal(con('https://ejemplo.com/pan.jpg'), 'https://ejemplo.com/pan.jpg');
  assert.equal(con(''), null);
  for (const mala of ['../secreto.jpg', 'C:/x.jpg', '/etc/passwd', 'pan.svg', 'javascript:alert(1)', 'http://x.com/a.jpg', 'a"onerror=x.jpg']) {
    assert.match(errores(`plato;alergenos;foto\nPan;gluten;${mala}\n`).join('\n'), /foto/, mala);
  }
});
