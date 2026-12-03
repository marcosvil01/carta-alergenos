#!/usr/bin/env node
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync, statSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import qrcode from 'qrcode-generator';
import { leerCarta, ErrorCarta } from '../src/carta.js';
import { paginaCarta, paginaImprimible, colorValido, fuentesDe } from '../src/html.js';
import { NOMBRES_ESTILO } from '../src/estilos.js';

const AYUDA = `Uso: carta-alergenos <carta.csv> --nombre "Nombre del local" [opciones]

  --nombre        Nombre del restaurante (obligatorio)
  --subtitulo     Línea bajo el nombre (dirección, tipo de cocina...)
  --estilo        lata (por defecto), pizarra o clasica
  --color         Color del local en hex (por defecto #b8322a)
  --url           Dirección donde estará publicada la carta: genera qr.svg
  --salida        Carpeta de salida (por defecto ./carta)
  --fecha         Fecha de la última revisión (por defecto, hoy)
  --menu-dia      CSV del menú del día (mismas columnas; secciones: Primeros, Segundos...)
  --precio-menu   Precio del menú del día (ejemplo: 13,50)
  --menu-incluye  Qué incluye el menú (ejemplo: "Pan, bebida y postre o café")
  --nota          Línea extra al pie de la carta (por ejemplo, créditos de las fotos)

La columna opcional «Foto» lleva el nombre de un archivo de imagen junto al CSV
(jpg, png, webp o avif) o una dirección https://. Las fotos se copian a <salida>/fotos/.

Genera index.html (carta para el móvil), alergenos.html (tabla para imprimir) y qr.svg.`;

// Cada letra viaja con su licencia OFL.
const licenciaDe = (archivo) => `OFL-${archivo.toLowerCase().replace(/-?(regular|\d+)?\.(woff2|ttf)$/, '').replace(/-/g, '')}.txt`;
const PRECIO = /^\d{1,5}([.,]\d{1,2})?$/;

function salir(msg, code = 1) { console.error(msg); process.exit(code); }

let args;
try {
  args = parseArgs({
    allowPositionals: true,
    options: {
      nombre: { type: 'string' }, estilo: { type: 'string' }, subtitulo: { type: 'string' }, color: { type: 'string' },
      url: { type: 'string' }, salida: { type: 'string' }, fecha: { type: 'string' }, ayuda: { type: 'boolean', short: 'h' },
      'menu-dia': { type: 'string' }, 'precio-menu': { type: 'string' }, 'menu-incluye': { type: 'string' }, nota: { type: 'string' },
    },
  });
} catch (e) { salir(`${e.message}\n\n${AYUDA}`); }

const { values: o, positionals } = args;
if (o.ayuda || positionals.length !== 1) salir(AYUDA, o.ayuda ? 0 : 1);
if (!o.nombre?.trim()) salir('Falta --nombre.\n\n' + AYUDA);
if (o.estilo && !NOMBRES_ESTILO.includes(o.estilo)) salir(`--estilo «${o.estilo}» no existe: elige ${NOMBRES_ESTILO.join(', ')}.`);
if (o.color && !colorValido(o.color)) salir(`--color «${o.color}» no válido: usa hex, por ejemplo #b8322a.`);
if (o.url && !/^https?:\/\/[^\s]+$/i.test(o.url)) salir(`--url «${o.url}» no válida: tiene que empezar por https://`);
const precioMenu = o['precio-menu']?.trim().replace(/\s*€$/, '');
if (precioMenu && !PRECIO.test(precioMenu)) salir(`--precio-menu «${o['precio-menu']}» no válido (ejemplo: 13,50).`);
if ((precioMenu || o['menu-incluye']) && !o['menu-dia']) salir('--precio-menu y --menu-incluye necesitan --menu-dia con el CSV del menú.');

function cargar(ruta, quien) {
  let texto;
  try { texto = readFileSync(ruta, 'utf8'); } catch (e) { salir(`No puedo leer «${ruta}»: ${e.code ?? e.message}`); }
  try { return leerCarta(texto); } catch (e) {
    if (e instanceof ErrorCarta) salir(`${quien}: ${e.message}\n\nNo se ha generado nada: corrige el archivo y vuelve a intentarlo.`);
    throw e;
  }
}

const carta = cargar(positionals[0], 'Carta');
const menu = o['menu-dia'] ? cargar(o['menu-dia'], 'Menú del día') : null;

// Fotos locales: se comprueban todas antes de escribir nada y luego se copian a <salida>/fotos/.
const copias = [];
const faltan = [];
for (const [c, csv, quien] of [[carta, positionals[0], 'Carta'], [menu, o['menu-dia'], 'Menú del día']]) {
  if (!c) continue;
  const base = dirname(resolve(csv));
  for (const p of c.secciones.flatMap((s) => s.platos)) {
    if (!p.foto || p.foto.startsWith('https://')) continue;
    const origen = resolve(base, p.foto);
    if (!existsSync(origen) || !statSync(origen).isFile()) { faltan.push(`${quien}, línea ${p.linea} («${p.nombre}»): no encuentro la foto «${p.foto}» junto al CSV.`); continue; }
    // Si ya están en una carpeta «fotos» junto al CSV, se respeta la ruta (sin fotos/fotos/).
    // shortcut: dos CSV de carpetas distintas con la misma ruta de foto se pisan; avisar si llega a pasar.
    const rel = p.foto.startsWith('fotos/') ? p.foto : 'fotos/' + p.foto;
    copias.push([origen, rel]);
    p.foto = rel.split('/').map(encodeURIComponent).join('/');
  }
}
if (faltan.length) salir(`${faltan.join('\n')}\n\nNo se ha generado nada: pon las fotos junto al CSV y vuelve a intentarlo.`);

const fecha = o.fecha ?? new Date().toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
const estilo = o.estilo ?? 'lata';
const menuDia = menu ? { carta: menu, precio: precioMenu ? Number(precioMenu.replace(',', '.')) : null, incluye: o['menu-incluye']?.trim() } : undefined;
const opciones = { nombre: o.nombre.trim(), subtitulo: o.subtitulo, color: o.color, estilo, actualizado: fecha, menuDia, nota: o.nota?.trim() };
const dir = resolve(o.salida ?? 'carta');
mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, 'index.html'), paginaCarta(carta, opciones));
writeFileSync(join(dir, 'alergenos.html'), paginaImprimible(carta, opciones));
const hechos = ['index.html', 'alergenos.html'];
const letras = fuentesDe(estilo);
if (letras.length) {
  const origen = fileURLToPath(new URL('../fuentes/', import.meta.url));
  mkdirSync(join(dir, 'fuentes'), { recursive: true });
  for (const f of [...letras, ...new Set(letras.map(licenciaDe))]) copyFileSync(join(origen, f), join(dir, 'fuentes', f));
  hechos.push('fuentes/');
}
for (const [origen, rel] of copias) {
  const destino = join(dir, rel);
  mkdirSync(dirname(destino), { recursive: true });
  copyFileSync(origen, destino);
}
if (copias.length) hechos.push(`fotos/ (${new Set(copias.map((c) => c[0])).size})`);
if (o.url) {
  const qr = qrcode(0, 'M');
  qr.addData(o.url);
  qr.make();
  writeFileSync(join(dir, 'qr.svg'), qr.createSvgTag({ cellSize: 8, margin: 4, scalable: true }));
  hechos.push('qr.svg');
}
const n = carta.secciones.reduce((t, s) => t + s.platos.length, 0);
const nm = menu ? menu.secciones.reduce((t, s) => t + s.platos.length, 0) : 0;
console.log(`Carta generada: ${n} platos en ${carta.secciones.length} secciones${nm ? ` y menú del día con ${nm} platos` : ''}.\n${hechos.map((f) => '  ' + join(dir, f)).join('\n')}`);
