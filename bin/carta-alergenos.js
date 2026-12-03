#!/usr/bin/env node
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import qrcode from 'qrcode-generator';
import { leerCarta, ErrorCarta } from '../src/carta.js';
import { paginaCarta, paginaImprimible, colorValido } from '../src/html.js';

const AYUDA = `Uso: carta-alergenos <carta.csv> --nombre "Nombre del local" [opciones]

  --nombre      Nombre del restaurante (obligatorio)
  --subtitulo   Línea bajo el nombre (dirección, tipo de cocina...)
  --color       Color del local en hex (por defecto #9a3412)
  --url         Dirección donde estará publicada la carta: genera qr.svg
  --salida      Carpeta de salida (por defecto ./carta)
  --fecha       Fecha de la última revisión (por defecto, hoy)

Genera index.html (carta para el móvil), alergenos.html (tabla para imprimir) y qr.svg.`;

function salir(msg, code = 1) { console.error(msg); process.exit(code); }

let args;
try {
  args = parseArgs({
    allowPositionals: true,
    options: {
      nombre: { type: 'string' }, subtitulo: { type: 'string' }, color: { type: 'string' },
      url: { type: 'string' }, salida: { type: 'string' }, fecha: { type: 'string' }, ayuda: { type: 'boolean', short: 'h' },
    },
  });
} catch (e) { salir(`${e.message}\n\n${AYUDA}`); }

const { values: o, positionals } = args;
if (o.ayuda || positionals.length !== 1) salir(AYUDA, o.ayuda ? 0 : 1);
if (!o.nombre?.trim()) salir('Falta --nombre.\n\n' + AYUDA);
if (o.color && !colorValido(o.color)) salir(`--color «${o.color}» no válido: usa hex, por ejemplo #9a3412.`);
if (o.url && !/^https?:\/\/[^\s]+$/i.test(o.url)) salir(`--url «${o.url}» no válida: tiene que empezar por https://`);

let texto;
try { texto = readFileSync(positionals[0], 'utf8'); } catch (e) { salir(`No puedo leer «${positionals[0]}»: ${e.code ?? e.message}`); }

let carta;
try { carta = leerCarta(texto); } catch (e) {
  if (e instanceof ErrorCarta) salir(`${e.message}\n\nNo se ha generado nada: corrige el archivo y vuelve a intentarlo.`);
  throw e;
}

const fecha = o.fecha ?? new Date().toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
const opciones = { nombre: o.nombre.trim(), subtitulo: o.subtitulo, color: o.color, actualizado: fecha };
const dir = resolve(o.salida ?? 'carta');
mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, 'index.html'), paginaCarta(carta, opciones));
writeFileSync(join(dir, 'alergenos.html'), paginaImprimible(carta, opciones));
const hechos = ['index.html', 'alergenos.html'];
if (o.url) {
  const qr = qrcode(0, 'M');
  qr.addData(o.url);
  qr.make();
  writeFileSync(join(dir, 'qr.svg'), qr.createSvgTag({ cellSize: 8, margin: 4, scalable: true }));
  hechos.push('qr.svg');
}
const n = carta.secciones.reduce((t, s) => t + s.platos.length, 0);
console.log(`Carta generada: ${n} platos en ${carta.secciones.length} secciones.\n${hechos.map((f) => '  ' + join(dir, f)).join('\n')}`);
