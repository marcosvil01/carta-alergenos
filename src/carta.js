// Lee la carta desde CSV y la valida. Si hay cualquier error, no devuelve carta:
// una carta de alérgenos incompleta es peor que ninguna.
import { leerCSV } from './csv.js';
import { ALERGENOS, clave, idAlergeno, NINGUNO } from './alergenos.js';

const COLUMNAS = {
  seccion: ['seccion', 'categoria', 'apartado'],
  plato: ['plato', 'nombre', 'producto'],
  descripcion: ['descripcion', 'ingredientes'],
  precio: ['precio', 'pvp'],
  alergenos: ['alergenos', 'contiene'],
  trazas: ['trazas', 'puede contener'],
  foto: ['foto', 'imagen', 'fotografia'],
};

const AMBIGUOS = {
  marisco: 'escribe «crustáceos» y/o «moluscos»',
  mariscos: 'escribe «crustáceos» y/o «moluscos»',
  'frutos rojos': 'no es un alérgeno de declaración obligatoria',
};

export class ErrorCarta extends Error {
  constructor(errores) {
    super(`La carta tiene ${errores.length} error(es):\n` + errores.map((e) => `  - ${e}`).join('\n'));
    this.errores = errores;
  }
}

// Foto: un archivo de imagen junto al CSV (sin salir de su carpeta) o una dirección https.
export function fotoValida(f) {
  if (/^https:\/\/[^\s"'<>()\\]+$/i.test(f)) return true;
  const partes = f.split('/');
  return /\.(jpe?g|png|webp|avif)$/i.test(f) && !/^[a-z]:/i.test(f)
    && partes.every((p) => p && p !== '..' && /^[\p{L}\p{N}_\-. ]+$/u.test(p));
}

const separarLista = (s) => s.split(/[,;/|+]|\by\b/).map((x) => x.trim()).filter(Boolean);

function leerAlergenos(celda, donde, errores, obligatorio) {
  const t = clave(celda ?? '');
  if (t === '') {
    if (obligatorio) errores.push(`${donde}: falta la columna de alérgenos. Si no tiene ninguno, escribe «ninguno».`);
    return [];
  }
  if (NINGUNO.has(t)) return [];
  const ids = new Set();
  for (const parte of separarLista(celda)) {
    const id = idAlergeno(parte);
    if (id) { ids.add(id); continue; }
    const pista = AMBIGUOS[clave(parte)];
    errores.push(`${donde}: «${parte}» no es uno de los 14 alérgenos${pista ? ` (${pista})` : ''}.`);
  }
  return ALERGENOS.map((a) => a.id).filter((id) => ids.has(id)); // orden oficial
}

export function leerCarta(texto) {
  if (typeof texto !== 'string') throw new TypeError('leerCarta espera el texto del CSV');
  if (texto.includes('�')) {
    throw new ErrorCarta(['El archivo no está en UTF-8 (salen caracteres raros). En Excel: Guardar como → «CSV UTF-8».']);
  }
  const filas = leerCSV(texto.replace(/^﻿/, ''));
  if (filas.length < 2) throw new ErrorCarta(['El CSV no tiene platos (hace falta una fila de cabecera y al menos un plato).']);

  const cab = filas[0].celdas.map(clave);
  const col = {};
  for (const [campo, nombres] of Object.entries(COLUMNAS)) {
    const i = cab.findIndex((c) => nombres.includes(c));
    if (i >= 0) col[campo] = i;
  }
  const errores = [];
  for (const necesaria of ['plato', 'alergenos']) {
    if (col[necesaria] === undefined) errores.push(`Falta la columna «${necesaria}» en la cabecera (línea ${filas[0].linea}).`);
  }
  if (errores.length) throw new ErrorCarta(errores);

  const secciones = [];
  let actual = null;
  for (const { linea, celdas } of filas.slice(1)) {
    const v = (campo) => (col[campo] === undefined ? '' : (celdas[col[campo]] ?? '').trim());
    const nombre = v('plato');
    const donde = `Línea ${linea}${nombre ? ` («${nombre}»)` : ''}`;
    if (!nombre) { errores.push(`${donde}: falta el nombre del plato.`); continue; }

    const precio = v('precio').replace(/\s*€$/, '');
    if (precio && !/^\d{1,5}([.,]\d{1,2})?$/.test(precio)) errores.push(`${donde}: precio «${v('precio')}» no válido (ejemplo: 12,50).`);

    const nombreSeccion = v('seccion') || actual?.nombre || 'Carta';
    if (!actual || actual.nombre !== nombreSeccion) {
      actual = secciones.find((s) => s.nombre === nombreSeccion) ?? { nombre: nombreSeccion, platos: [] };
      if (!secciones.includes(actual)) secciones.push(actual);
    }
    const foto = v('foto').replaceAll('\\', '/');
    if (foto && !fotoValida(foto)) errores.push(`${donde}: foto «${v('foto')}» no válida: pon el nombre de un archivo jpg, png, webp o avif que esté junto al CSV, o una dirección https://`);
    const alergenos = leerAlergenos(v('alergenos'), donde, errores, true);
    // «Puede contener trazas» solo tiene sentido para lo que el plato no contiene ya.
    const trazas = leerAlergenos(v('trazas'), donde, errores, false).filter((id) => !alergenos.includes(id));
    actual.platos.push({
      linea,
      nombre,
      descripcion: v('descripcion'),
      precio: precio ? Number(precio.replace(',', '.')) : null,
      alergenos,
      trazas,
      foto: foto || null,
    });
  }
  if (errores.length) throw new ErrorCarta(errores);
  return { secciones };
}
