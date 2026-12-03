// Genera las páginas: carta.html (móvil) e imprimible.html (tabla A4 para la inspección).
import { ALERGENOS } from './alergenos.js';

const NOMBRE = Object.fromEntries(ALERGENOS.map((a) => [a.id, a.nombre]));

export const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** Solo colores hex: el valor acaba dentro de CSS. */
export function colorValido(c) {
  return /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(c ?? '');
}

/** Blanco o negro, el que más contraste dé sobre el color (WCAG). */
export function tintaSobre(hex) {
  const h = hex.length === 4 ? hex.replace(/^#(.)(.)(.)$/, '#$1$1$2$2$3$3') : hex;
  const lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  const [r, g, b] = [1, 3, 5].map((i) => lin(parseInt(h.slice(i, i + 2), 16)));
  const L = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return (1.05 / (L + 0.05)) >= ((L + 0.05) / 0.05) ? '#ffffff' : '#111111';
}

const precio = (p) => (p == null ? '' : p.toLocaleString('es-ES', { minimumFractionDigits: p % 1 ? 2 : 0, maximumFractionDigits: 2 }) + ' €');

/** «a, b y c» */
export const enumerar = (xs, c = 'y') => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} ${c} ${xs.at(-1)}`);

const slug = (s, i) => 's' + i + '-' + s.normalize('NFD').replace(/[^\w]+/g, '-').toLowerCase().replace(/^-|-$/g, '');

function plato(p) {
  const chips = p.alergenos.length
    ? `<ul class="alg" aria-label="Contiene">${p.alergenos.map((id) => `<li>${esc(NOMBRE[id])}</li>`).join('')}</ul>`
    : `<p class="sin">Sin alérgenos declarados</p>`;
  const trazas = p.trazas.length
    ? `<p class="trz">Puede contener trazas de ${esc(enumerar(p.trazas.map((id) => NOMBRE[id].toLowerCase())))}</p>`
    : '';
  return `<li class="plato" data-a="${p.alergenos.join(' ')}" data-t="${p.trazas.join(' ')}">
  <div class="fila"><h3>${esc(p.nombre)}</h3>${p.precio == null ? '' : `<span class="pre">${esc(precio(p.precio))}</span>`}</div>
  ${p.descripcion ? `<p class="desc">${esc(p.descripcion)}</p>` : ''}
  ${chips}${trazas}
  <p class="aviso" hidden></p>
</li>`;
}

const CSS_CARTA = `
:root{--acento:#9a3412;--sobre:#fff;--fondo:#fbf8f3;--tinta:#1c1917;--suave:#57534e;--linea:#e7e1d8;--chip:#f1ebe2;--peligro:#b91c1c;--aviso:#92400e;
--serif:"Iowan Old Style","Palatino Linotype",Palatino,"Book Antiqua",Georgia,serif;--sans:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
@media (prefers-color-scheme:dark){:root{--fondo:#1a1715;--tinta:#f5f0e8;--suave:#b8afa3;--linea:#3a332d;--chip:#2c2622;--peligro:#f87171;--aviso:#fbbf24}}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--fondo);color:var(--tinta);font:16px/1.5 var(--sans)}
.envoltura{max-width:40rem;margin:0 auto;padding:0 1.25rem}
a{color:inherit}
.saltar{position:absolute;left:-999px}.saltar:focus{left:1rem;top:1rem;z-index:9;background:var(--fondo);padding:.5rem 1rem}
header.cab{padding:2.5rem 0 1rem;text-align:center}
header.cab h1{font:600 clamp(2rem,8vw,2.75rem)/1.1 var(--serif);margin:0;letter-spacing:-.01em}
header.cab p{margin:.5rem 0 0;color:var(--suave)}
.barra{position:sticky;top:0;z-index:5;background:var(--fondo);border-bottom:1px solid var(--linea)}
.barra .envoltura{display:flex;gap:.5rem;align-items:center;padding-top:.5rem;padding-bottom:.5rem}
nav.secciones{display:flex;gap:.25rem;overflow-x:auto;flex:1;min-width:0;scrollbar-width:none;-webkit-mask-image:linear-gradient(90deg,#000 calc(100% - 2rem),transparent);mask-image:linear-gradient(90deg,#000 calc(100% - 2rem),transparent);padding-right:2rem;margin-left:-.75rem}
nav.secciones a{white-space:nowrap;text-decoration:none;padding:.6rem .75rem;border-radius:999px;color:var(--suave);min-height:44px;display:inline-flex;align-items:center}
nav.secciones a:hover{color:var(--tinta);background:var(--chip)}
button{font:inherit;cursor:pointer}
.btn-filtro{flex:none;min-height:44px;padding:0 1rem;border-radius:999px;border:0;background:var(--acento);color:var(--sobre);font-weight:600;transition:transform .12s ease,filter .12s ease}
.btn-filtro:hover{filter:brightness(1.08)}.btn-filtro:active{transform:scale(.97)}
.btn-filtro[data-n]:not([data-n="0"])::after{content:" · " attr(data-n)}
:focus-visible{outline:3px solid var(--acento);outline-offset:2px}
dialog{border:0;border-radius:16px;padding:0;max-width:32rem;width:calc(100% - 2rem);background:var(--fondo);color:var(--tinta);box-shadow:0 20px 60px rgb(0 0 0/.3)}
dialog::backdrop{background:rgb(0 0 0/.45)}
dialog form{padding:1.5rem}
dialog h2{font:600 1.5rem/1.2 var(--serif);margin:0 0 .25rem}
dialog p{margin:0 0 1rem;color:var(--suave)}
.opciones{display:grid;grid-template-columns:1fr 1fr;gap:.5rem;margin:0 0 1.25rem;padding:0;border:0}
.opciones label{display:flex;gap:.6rem;align-items:center;min-height:44px;padding:0 .75rem;border:1px solid var(--linea);border-radius:10px;cursor:pointer}
.opciones label:has(input:checked){border-color:var(--acento);background:var(--chip);font-weight:600}
.opciones input{flex:none;width:1.15rem;height:1.15rem;accent-color:var(--acento)}
.acciones{display:flex;gap:.5rem;justify-content:flex-end}
.acciones button{min-height:44px;padding:0 1.1rem;border-radius:999px;border:1px solid var(--linea);background:transparent;color:var(--tinta)}
.acciones .ok{background:var(--acento);color:var(--sobre);border-color:var(--acento);font-weight:600}
.resumen{margin:1rem 0 0;padding:.75rem 1rem;border-radius:10px;background:var(--chip);color:var(--tinta)}
section.sec{padding:2rem 0 .5rem;scroll-margin-top:4.5rem}
section.sec h2{font:600 1.6rem/1.2 var(--serif);margin:0 0 .5rem;padding-bottom:.5rem;border-bottom:2px solid var(--acento)}
ul.platos{list-style:none;margin:0;padding:0}
.plato{padding:1rem 0;border-bottom:1px solid var(--linea)}
.plato .fila{display:flex;gap:1rem;align-items:baseline}
.plato h3{font:600 1.15rem/1.3 var(--serif);margin:0;flex:1}
.pre{font-variant-numeric:tabular-nums;font-weight:600;white-space:nowrap}
.desc{margin:.25rem 0 0;color:var(--suave)}
ul.alg{list-style:none;display:flex;flex-wrap:wrap;gap:.35rem;margin:.6rem 0 0;padding:0}
ul.alg li{font-size:.8125rem;padding:.15rem .6rem;border-radius:999px;background:var(--chip);border:1px solid var(--linea)}
.sin,.trz{margin:.5rem 0 0;font-size:.875rem;color:var(--suave)}
.trz{font-style:italic}
.plato.oculto{display:none}
.plato.ojo .trz{display:none}
.plato.ojo .aviso{display:block;margin:.6rem 0 0;padding-left:.6rem;border-left:3px solid var(--aviso);font-size:.875rem;font-weight:600;color:var(--aviso)}
footer.pie{margin:3rem 0 2rem;padding-top:1rem;border-top:1px solid var(--linea);font-size:.875rem;color:var(--suave)}
footer.pie p{margin:.25rem 0}
@media (prefers-reduced-motion:reduce){*{transition:none!important}}
`;

const JS_CARTA = `
(()=>{const d=document.getElementById('filtro'),f=d.querySelector('form'),b=document.querySelector('.btn-filtro'),r=document.getElementById('resumen');
const N=JSON.parse(document.getElementById('nombres').textContent);const K='carta-alergenos:'+location.pathname;
const lista=(s)=>s?s.split(' '):[];
const y=(xs,c)=>xs.length<2?xs.join(''):xs.slice(0,-1).join(', ')+' '+c+' '+xs[xs.length-1];
function aplicar(sel){let oc=0,oj=0;
for(const p of document.querySelectorAll('.plato')){const a=lista(p.dataset.a),t=lista(p.dataset.t);
const malA=a.filter(x=>sel.includes(x)),malT=t.filter(x=>sel.includes(x));
p.classList.toggle('oculto',malA.length>0);if(malA.length)oc++;
p.classList.toggle('ojo',!malA.length&&malT.length>0);const av=p.querySelector('.aviso');
if(!malA.length&&malT.length){oj++;av.hidden=false;av.textContent='Ojo: puede contener trazas de '+y(malT.map(x=>N[x].toLowerCase()),'y')}else av.hidden=true;}
for(const s of document.querySelectorAll('section.sec')){const vacia=!s.querySelector('.plato:not(.oculto)');s.hidden=vacia;const a=document.querySelector('nav.secciones a[href="#'+s.id+'"]');if(a)a.hidden=vacia}
b.dataset.n=sel.length;
if(sel.length){r.hidden=false;r.textContent='Sin '+y(sel.map(x=>N[x].toLowerCase()),'ni')+': ocultamos '+oc+(oc===1?' plato':' platos')+(oj?' y te avisamos de '+oj+' con posibles trazas':'')+'.'}else r.hidden=true;
try{localStorage.setItem(K,JSON.stringify(sel))}catch{}}
b.addEventListener('click',()=>d.showModal());
f.addEventListener('submit',e=>{e.preventDefault();aplicar([...f.querySelectorAll('input:checked')].map(i=>i.value));d.close()});
f.querySelector('.limpiar').addEventListener('click',()=>{f.reset();aplicar([]);d.close()});
let g=[];try{g=JSON.parse(localStorage.getItem(K)||'[]').filter(x=>N[x])}catch{}
for(const i of f.querySelectorAll('input'))i.checked=g.includes(i.value);
b.hidden=false;if(g.length)aplicar(g);})();
`;

export function paginaCarta(carta, { nombre, subtitulo = '', color = '#9a3412', actualizado }) {
  if (!colorValido(color)) throw new Error(`Color no válido: «${color}» (usa hex, por ejemplo #9a3412)`);
  const secs = carta.secciones.map((s, i) => ({ ...s, id: slug(s.nombre, i) }));
  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Carta · ${esc(nombre)}</title>
<meta name="description" content="Carta de ${esc(nombre)} con los alérgenos de cada plato.">
<meta name="theme-color" content="${color}">
<link rel="icon" href="data:,">
<style>${CSS_CARTA.replace('--acento:#9a3412;--sobre:#fff', `--acento:${color};--sobre:${tintaSobre(color)}`)}</style>
</head>
<body>
<a class="saltar" href="#carta">Ir a la carta</a>
<header class="cab envoltura">
  <h1>${esc(nombre)}</h1>
  ${subtitulo ? `<p>${esc(subtitulo)}</p>` : ''}
</header>
<div class="barra"><div class="envoltura">
  <nav class="secciones" aria-label="Secciones de la carta">${secs.map((s) => `<a href="#${s.id}">${esc(s.nombre)}</a>`).join('')}</nav>
  <button type="button" class="btn-filtro" data-n="0" hidden aria-haspopup="dialog">Alérgenos</button>
</div></div>
<main id="carta" class="envoltura">
  <p id="resumen" class="resumen" role="status" hidden></p>
${secs.map((s) => `  <section class="sec" id="${s.id}" aria-labelledby="${s.id}-t">
    <h2 id="${s.id}-t">${esc(s.nombre)}</h2>
    <ul class="platos">
${s.platos.map(plato).join('\n')}
    </ul>
  </section>`).join('\n')}
  <footer class="pie">
    <p>Información de alérgenos según el Reglamento (UE) 1169/2011. Si tienes una alergia o intolerancia, avisa al personal antes de pedir.</p>
    ${actualizado ? `<p>Actualizada el ${esc(actualizado)}.</p>` : ''}
  </footer>
</main>
<dialog id="filtro" aria-labelledby="filtro-t">
  <form method="dialog">
    <h2 id="filtro-t">¿Qué no puedes comer?</h2>
    <p>Ocultamos los platos que lo contienen y avisamos de las posibles trazas.</p>
    <fieldset class="opciones"><legend class="saltar">Alérgenos</legend>
${ALERGENOS.map((a) => `      <label><input type="checkbox" name="a" value="${a.id}"> ${esc(a.nombre)}</label>`).join('\n')}
    </fieldset>
    <div class="acciones"><button type="button" class="limpiar">Quitar filtro</button><button class="ok">Aplicar</button></div>
  </form>
</dialog>
<script type="application/json" id="nombres">${JSON.stringify(NOMBRE).replace(/</g, '\\u003c')}</script>
<script>${JS_CARTA}</script>
</body>
</html>
`;
}

export function paginaImprimible(carta, { nombre, actualizado }) {
  const cab = ALERGENOS.map((a) => `<th scope="col"><span>${esc(a.nombre)}</span></th>`).join('');
  const filas = carta.secciones.map((s) => `
<tr class="sec"><th colspan="${ALERGENOS.length + 1}" scope="rowgroup">${esc(s.nombre)}</th></tr>
${s.platos.map((p) => `<tr><th scope="row">${esc(p.nombre)}</th>${ALERGENOS.map((a) =>
    p.alergenos.includes(a.id) ? '<td class="si" aria-label="Contiene">●</td>'
      : p.trazas.includes(a.id) ? '<td class="tr" aria-label="Puede contener trazas">T</td>' : '<td></td>').join('')}</tr>`).join('\n')}`).join('');
  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Alérgenos · ${esc(nombre)}</title>
<style>
@page{size:A4 landscape;margin:10mm}
*{box-sizing:border-box}
body{margin:0;padding:1.5rem;font:11px/1.3 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#111;background:#fff}
header{display:flex;justify-content:space-between;align-items:baseline;gap:1rem;margin-bottom:.75rem}
h1{font:600 20px/1.2 Georgia,serif;margin:0}
header p{margin:0;color:#444}
table{border-collapse:collapse;width:100%}
th,td{border:1px solid #999;padding:3px 4px}
thead th{height:110px;vertical-align:bottom;font-weight:600;width:5%}
thead th span{writing-mode:vertical-rl;transform:rotate(180deg);white-space:nowrap}
thead th:first-child{width:auto;text-align:left;vertical-align:bottom}
tbody th{text-align:left;font-weight:500}
td{text-align:center;font-weight:700;font-size:14px}
td.si{background:#e5e5e5}
td.tr{color:#555}
tr.sec th{background:#f3f3f3;font-weight:700;text-transform:uppercase;letter-spacing:.04em}
tr{break-inside:avoid}
thead{display:table-header-group}
.ley{margin-top:.75rem;color:#333;display:flex;gap:2rem;flex-wrap:wrap}
.firma{margin-top:1.5rem;display:flex;gap:3rem}
.firma span{border-top:1px solid #333;padding-top:2px;min-width:14rem}
@media screen{body{max-width:1200px;margin:0 auto}}
</style>
</head>
<body>
<header>
  <h1>Información de alérgenos · ${esc(nombre)}</h1>
  <p>Reglamento (UE) 1169/2011 · RD 126/2015${actualizado ? ` · Actualizada el ${esc(actualizado)}` : ''}</p>
</header>
<table>
<thead><tr><th scope="col">Plato</th>${cab}</tr></thead>
<tbody>${filas}
</tbody>
</table>
<div class="ley"><span>● Contiene</span><span>T Puede contener trazas</span><span>Celda vacía: no lo contiene según la información del establecimiento</span></div>
<div class="firma"><span>Responsable</span><span>Fecha de revisión</span></div>
</body>
</html>
`;
}
