// Formato común «carta-alergenos/1»: la carta en JSON, para que otras piezas (panel, pedidos, cocina)
// lean y escriban lo mismo. Esquema público: formato/carta-1.schema.json.
// Reglas de versión: dentro de la 1 solo se AÑADEN campos opcionales (los desconocidos se ignoran);
// cualquier cambio que rompa sube a «carta-alergenos/2».
import { ALERGENOS } from './alergenos.js';
import { ErrorCarta, fotoValida } from './carta.js';

export const FORMATO = 'carta-alergenos/1';
const IDS = ALERGENOS.map((a) => a.id);
const esObj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);

function texto(v, donde, errores, obligatorio) {
  if (v === undefined || v === null || v === '') {
    if (obligatorio) errores.push(`${donde}: falta.`);
    return '';
  }
  if (typeof v !== 'string') { errores.push(`${donde}: tiene que ser texto.`); return ''; }
  return v.trim();
}

// Alérgenos: solo los ids oficiales. En JSON no hay alias: lo escribe una máquina, no una persona.
function ids(v, donde, errores, obligatorio) {
  if (v === undefined) {
    if (obligatorio) errores.push(`${donde}: falta. Si el plato no tiene ninguno, pon [].`);
    return [];
  }
  if (!Array.isArray(v)) { errores.push(`${donde}: tiene que ser una lista de alérgenos.`); return []; }
  for (const x of v) if (!IDS.includes(x)) errores.push(`${donde}: «${x}» no es uno de los 14 ids (${IDS.join(', ')}).`);
  return IDS.filter((id) => v.includes(id)); // orden oficial, sin repetidos
}

function secciones(v, donde, errores) {
  if (!Array.isArray(v) || !v.length) { errores.push(`${donde}: tiene que ser una lista con al menos una sección.`); return []; }
  return v.map((s, i) => {
    const ds = `${donde}[${i}]`;
    if (!esObj(s)) { errores.push(`${ds}: tiene que ser un objeto.`); return { nombre: '', platos: [] }; }
    const nombre = texto(s.nombre, `${ds}.nombre`, errores, true);
    if (!Array.isArray(s.platos) || !s.platos.length) { errores.push(`${ds}.platos: tiene que ser una lista con al menos un plato.`); return { nombre, platos: [] }; }
    const platos = s.platos.map((p, j) => {
      const dp = `${ds}.platos[${j}]`;
      if (!esObj(p)) { errores.push(`${dp}: tiene que ser un objeto.`); return null; }
      const n = texto(p.nombre, `${dp}.nombre`, errores, true);
      const donde2 = n ? `${dp} («${n}»)` : dp;
      let precio = null;
      if (p.precio !== undefined && p.precio !== null) {
        if (typeof p.precio !== 'number' || !Number.isFinite(p.precio) || p.precio < 0 || p.precio > 99999) errores.push(`${donde2}.precio: número de 0 a 99999.`);
        else precio = Math.round(p.precio * 100) / 100;
      }
      let foto = null;
      if (p.foto !== undefined && p.foto !== null && p.foto !== '') {
        foto = typeof p.foto === 'string' ? p.foto.replaceAll('\\', '/') : '';
        if (!fotoValida(foto)) { errores.push(`${donde2}.foto: archivo jpg, png, webp o avif junto al JSON, o dirección https://`); foto = null; }
      }
      const alergenos = ids(p.alergenos, `${donde2}.alergenos`, errores, true);
      const trazas = ids(p.trazas, `${donde2}.trazas`, errores, false).filter((id) => !alergenos.includes(id));
      return { donde: donde2, nombre: n, descripcion: texto(p.descripcion, `${donde2}.descripcion`, errores, false), precio, alergenos, trazas, foto };
    }).filter(Boolean);
    return { nombre, platos };
  });
}

/**
 * Lee una carta en formato común. Igual de estricta que el CSV: con cualquier error lanza ErrorCarta.
 * @returns {{ carta, menuDia?: { carta, precio, incluye }, local: { nombre?, subtitulo? } }}
 */
export function leerCartaJSON(entrada) {
  let d = entrada;
  if (typeof entrada === 'string') {
    try { d = JSON.parse(entrada.replace(/^﻿/, '')); } catch (e) { throw new ErrorCarta([`El JSON no se puede leer: ${e.message}`]); }
  }
  if (!esObj(d)) throw new ErrorCarta(['El JSON tiene que ser un objeto con «formato» y «secciones».']);
  if (d.formato !== FORMATO) {
    throw new ErrorCarta([`«formato» tiene que ser «${FORMATO}»${typeof d.formato === 'string' ? ` (llega «${d.formato}»: esta versión no lo entiende)` : ''}.`]);
  }
  const errores = [];
  const local = esObj(d.local)
    ? { nombre: texto(d.local.nombre, 'local.nombre', errores, false) || undefined, subtitulo: texto(d.local.subtitulo, 'local.subtitulo', errores, false) || undefined }
    : {};
  const carta = { secciones: secciones(d.secciones, 'secciones', errores) };
  let menuDia;
  if (d.menuDia !== undefined && d.menuDia !== null) {
    if (!esObj(d.menuDia)) errores.push('menuDia: tiene que ser un objeto.');
    else {
      const m = d.menuDia;
      let precio = null;
      if (m.precio !== undefined && m.precio !== null) {
        if (typeof m.precio !== 'number' || !Number.isFinite(m.precio) || m.precio < 0 || m.precio > 99999) errores.push('menuDia.precio: número de 0 a 99999.');
        else precio = Math.round(m.precio * 100) / 100;
      }
      menuDia = { carta: { secciones: secciones(m.secciones, 'menuDia.secciones', errores) }, precio, incluye: texto(m.incluye, 'menuDia.incluye', errores, false) || undefined };
    }
  }
  if (errores.length) throw new ErrorCarta(errores);
  return { carta, menuDia, local };
}

const platosJSON = (secs) => secs.map((s) => ({
  nombre: s.nombre,
  platos: s.platos.map((p) => ({
    nombre: p.nombre,
    ...(p.descripcion ? { descripcion: p.descripcion } : {}),
    ...(p.precio == null ? {} : { precio: p.precio }),
    alergenos: p.alergenos,
    ...(p.trazas.length ? { trazas: p.trazas } : {}),
    ...(p.foto ? { foto: p.foto } : {}),
  })),
}));

/** Escribe la carta (venga de CSV o de JSON) en formato común. */
export function cartaAJSON(carta, { nombre, subtitulo, menuDia, actualizado } = {}) {
  return {
    formato: FORMATO,
    local: { ...(nombre ? { nombre } : {}), ...(subtitulo ? { subtitulo } : {}) },
    ...(actualizado ? { actualizado } : {}),
    secciones: platosJSON(carta.secciones),
    ...(menuDia ? { menuDia: { ...(menuDia.precio == null ? {} : { precio: menuDia.precio }), ...(menuDia.incluye ? { incluye: menuDia.incluye } : {}), secciones: platosJSON(menuDia.carta.secciones) } } : {}),
  };
}
