// Página de la carta para el móvil. La estructura es común; cada estilo (src/estilos.js) pone su mundo.
import { readFileSync } from 'node:fs';
import { ALERGENOS } from './alergenos.js';
import { ESTILOS, NOMBRES_ESTILO } from './estilos.js';
import { esc, colorValido, tintaSobre, enumerar } from './util.js';
import { simbolos, icono } from './iconos.js';

export { esc, colorValido, tintaSobre, enumerar } from './util.js';
export { paginaImprimible } from './imprimible.js';

const CSS_BASE = readFileSync(new URL('./base.css', import.meta.url), 'utf8');
const JS = readFileSync(new URL('./cliente.js', import.meta.url), 'utf8');
const NOMBRE = Object.fromEntries(ALERGENOS.map((a) => [a.id, a.nombre]));

export const precio = (p) => (p == null ? '' : p.toLocaleString('es-ES', { minimumFractionDigits: p % 1 ? 2 : 0, maximumFractionDigits: 2 }) + ' €');
const slug = (s, i) => 's' + i + '-' + s.normalize('NFD').replace(/[^\w]+/g, '-').toLowerCase().replace(/^-|-$/g, '');

function plato(p, nivel = 'h3') {
  const alg = p.alergenos.length
    ? `<div class="alg"><span class="et">Contiene</span><ul aria-label="Contiene">${p.alergenos.map((id) => `<li>${icono(id)}<span>${esc(NOMBRE[id])}</span></li>`).join('')}</ul></div>`
    : `<p class="sin-alg"><span class="et">Sin alérgenos declarados</span></p>`;
  const trz = p.trazas.length
    ? `<p class="trz"><span class="marca" aria-hidden="true">T</span><span class="txt">Puede contener trazas de ${esc(enumerar(p.trazas.map((id) => NOMBRE[id].toLowerCase())))}</span></p>`
    : '';
  const foto = p.foto ? ` data-foto="${esc(p.foto)}"` : '';
  return `<li class="plato" data-a="${p.alergenos.join(' ')}" data-t="${p.trazas.join(' ')}"${foto}><div class="plato-in"><div class="plato-c">
  <div class="plato-txt">
  <div class="fila"><${nivel}><button type="button" class="abrir" aria-haspopup="dialog">${esc(p.nombre)}</button></${nivel}>${p.precio == null ? '' : `<span class="pre">${esc(precio(p.precio))}</span>`}</div>
  ${p.descripcion ? `<p class="desc">${esc(p.descripcion)}</p>` : ''}
  ${alg}${trz}
  <p class="aviso"><span class="marca" aria-hidden="true">!</span><span class="aviso-txt"></span></p>
  </div>${p.foto ? `<div class="mini-marco"><img class="mini" src="${esc(p.foto)}" alt="" loading="lazy" decoding="async"></div>` : ''}
</div></div></li>`;
}

function menuDelDia(m) {
  if (!m) return '';
  return `  <section class="sec menu-dia" id="menu-del-dia" aria-labelledby="menu-del-dia-t">
    <div class="banda"><span class="n">Hoy</span><h2 id="menu-del-dia-t">Menú del día</h2></div>
    <div class="menu-cab">${m.precio == null ? '' : `<span class="menu-precio">${esc(precio(m.precio))}</span>`}${m.incluye ? `<p class="menu-incluye">${esc(m.incluye)}</p>` : ''}</div>
${m.carta.secciones.map((s) => `    <div class="grupo-menu"><h3 class="menu-sub">${esc(s.nombre)}</h3>
    <ul class="platos">
${s.platos.map((p) => plato(p, 'h4')).join('\n')}
    </ul></div>`).join('\n')}
  </section>`;
}

const fuentesCSS = (estilo) => ESTILOS[estilo].fuentes
  .map((f) => `@font-face{font-family:"${f.familia}";font-weight:${f.peso};font-display:swap;src:url("fuentes/${f.archivo}") format("${f.archivo.endsWith('.ttf') ? 'truetype' : 'woff2'}")}`)
  .join('');

/**
 * @param carta  resultado de leerCarta
 * @param opciones.menuDia  { carta, precio, incluye } opcional: menú del día destacado arriba
 * @param opciones.nota  línea opcional al pie (por ejemplo, créditos de las fotos)
 */
export function paginaCarta(carta, { nombre, subtitulo = '', color = '#b8322a', estilo = 'lata', actualizado, menuDia, nota } = {}) {
  if (!colorValido(color)) throw new Error(`Color no válido: «${color}» (usa hex, por ejemplo #b8322a)`);
  if (!ESTILOS[estilo]) throw new Error(`Estilo «${estilo}» no existe. Elige: ${NOMBRES_ESTILO.join(', ')}`);
  const e = ESTILOS[estilo];
  const secs = carta.secciones.map((s, i) => ({ ...s, id: slug(s.nombre, i), n: i + 1 }));
  const enlaces = [
    ...(menuDia ? ['<a href="#menu-del-dia"><span class="n">Hoy</span>Menú del día</a>'] : []),
    ...secs.map((s) => `<a href="#${s.id}"><span class="n">Nº${s.n}</span>${esc(s.nombre)}</a>`),
  ];
  const vars = `--acento:${color};--sobre:${tintaSobre(color)};${e.variables(color)}`;
  return `<!DOCTYPE html>
<html lang="es" data-estilo="${estilo}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Carta · ${esc(nombre)}</title>
<meta name="description" content="Carta de ${esc(nombre)} con los alérgenos de cada plato.">
<meta name="theme-color" content="${color}">
<link rel="icon" href="data:,">
<style>${fuentesCSS(estilo)}:root{${vars}}${e.oscuro ? `@media (prefers-color-scheme:dark){:root{${e.oscuro}}}` : ''}${CSS_BASE}${e.css}</style>
</head>
<body>
<!-- Pictogramas de alérgenos: trazo de Lucide, licencia ISC, (c) Lucide Icons and Contributors -->
${simbolos()}
<a class="saltar" href="#carta">Ir a la carta</a>
<header class="cab">
  <div class="medallon entra" style="--i:0"><span class="pre">Carta</span><h1>${esc(nombre)}</h1><span class="post">Con alérgenos</span></div>
  ${subtitulo ? `<p class="cinta entra" style="--i:1">${esc(subtitulo)}</p>` : ''}
</header>
<div class="barra entra" style="--i:2">
  <div class="envoltura barra-fila">
    <nav class="secciones" aria-label="Secciones de la carta">${enlaces.join('')}</nav>
    <button type="button" class="btn-filtro" data-n="0" hidden aria-expanded="false" aria-controls="filtros" aria-label="Filtrar por alérgenos">Alérgenos<span class="cuenta" aria-hidden="true"></span><span class="flecha" aria-hidden="true"></span></button>
  </div>
  <div class="filtros" id="filtros" data-abierto="false"><div class="filtros-in"><div class="envoltura">
    <p class="filtros-t">Toca lo que no puedes comer.</p>
    <div class="chips" role="group" aria-label="Alérgenos que no puedes comer">${ALERGENOS.map((a) => `<button type="button" class="chip" data-id="${a.id}" aria-pressed="false"><span class="chip-ico">${icono(a.id)}</span><span>${esc(a.nombre)}</span></button>`).join('')}</div>
    <div class="filtros-pie"><p class="resumen" id="resumen" role="status" hidden><span class="resumen-txt"></span></p><div class="botones"><button type="button" class="quitar">Quitar filtro</button><button type="button" class="listo">Listo</button></div></div>
  </div></div></div>
</div>
<main id="carta" class="envoltura entra" style="--i:3">
${menuDelDia(menuDia)}
${secs.map((s) => `  <section class="sec" id="${s.id}" aria-labelledby="${s.id}-t">
    <div class="banda"><span class="n">Nº ${s.n}</span><h2 id="${s.id}-t">${esc(s.nombre)}</h2></div>
    <ul class="platos">
${s.platos.map((p) => plato(p)).join('\n')}
    </ul>
  </section>`).join('\n')}
  <footer class="pie">
    <p>Información de alérgenos según el Reglamento (UE) 1169/2011. Si tienes una alergia o intolerancia, avisa al personal antes de pedir.</p>
    ${actualizado ? `<p>Actualizada el ${esc(actualizado)}.</p>` : ''}
    ${nota ? `<p>${esc(nota)}</p>` : ''}
  </footer>
</main>
<dialog id="ficha" class="hoja" aria-labelledby="ficha-t">
  <div class="hoja-asa" aria-hidden="true"></div>
  <button type="button" class="hoja-cerrar" aria-label="Cerrar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
  <div class="hoja-cont"></div>
  <div class="hoja-nav"><button type="button" class="ant">‹ Anterior</button><span class="hoja-pos"></span><button type="button" class="sig">Siguiente ›</button></div>
</dialog>
<script type="application/json" id="nombres">${JSON.stringify(NOMBRE).replace(/</g, '\\u003c')}</script>
<script>${JS}</script>
</body>
</html>
`;
}

/** Archivos de letra que necesita un estilo (para copiarlos junto a la carta). */
export const fuentesDe = (estilo) => ESTILOS[estilo]?.fuentes.map((f) => f.archivo) ?? [];
