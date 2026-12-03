// Página de la carta para el móvil. La estructura es común; cada estilo (src/estilos.js) pone su mundo.
import { ALERGENOS } from './alergenos.js';
import { ESTILOS, NOMBRES_ESTILO } from './estilos.js';
import { esc, colorValido, tintaSobre, enumerar } from './util.js';
import { simbolos, icono } from './iconos.js';

export { esc, colorValido, tintaSobre, enumerar } from './util.js';
export { paginaImprimible } from './imprimible.js';

const NOMBRE = Object.fromEntries(ALERGENOS.map((a) => [a.id, a.nombre]));

const precio = (p) => (p == null ? '' : p.toLocaleString('es-ES', { minimumFractionDigits: p % 1 ? 2 : 0, maximumFractionDigits: 2 }) + ' €');
const slug = (s, i) => 's' + i + '-' + s.normalize('NFD').replace(/[^\w]+/g, '-').toLowerCase().replace(/^-|-$/g, '');

function plato(p) {
  const alg = p.alergenos.length
    ? `<div class="alg"><span class="et">Contiene</span><ul aria-label="Contiene">${p.alergenos.map((id) => `<li>${icono(id)}<span>${esc(NOMBRE[id])}</span></li>`).join('')}</ul></div>`
    : `<p class="sin-alg"><span class="et">Sin alérgenos declarados</span></p>`;
  const trz = p.trazas.length
    ? `<p class="trz"><span class="marca" aria-hidden="true">T</span><span class="txt">Puede contener trazas de ${esc(enumerar(p.trazas.map((id) => NOMBRE[id].toLowerCase())))}</span></p>`
    : '';
  return `<li class="plato" data-a="${p.alergenos.join(' ')}" data-t="${p.trazas.join(' ')}"><div class="plato-in"><div class="plato-c">
  <div class="fila"><h3>${esc(p.nombre)}</h3>${p.precio == null ? '' : `<span class="pre">${esc(precio(p.precio))}</span>`}</div>
  ${p.descripcion ? `<p class="desc">${esc(p.descripcion)}</p>` : ''}
  ${alg}${trz}
  <p class="aviso"><span class="marca" aria-hidden="true">!</span><span class="aviso-txt"></span></p>
</div></div></li>`;
}

const fuentesCSS = (estilo) => ESTILOS[estilo].fuentes
  .map((f) => `@font-face{font-family:"${f.familia}";font-weight:${f.peso};font-display:swap;src:url("fuentes/${f.archivo}") format("${f.archivo.endsWith('.ttf') ? 'truetype' : 'woff2'}")}`)
  .join('');

// Base común: estructura, comportamiento y movimiento. Los estilos solo pintan.
const CSS_BASE = `
:root{--margen:1.25rem;--ancho:42rem;--sans:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;--display:"Alfa Slab One",Georgia,serif;--et:"Barlow Condensed","Arial Narrow",sans-serif-condensed,sans-serif;--mano:"Kalam","Segoe Print","Comic Sans MS",cursive;
--ease-out:cubic-bezier(0.23,1,0.32,1)}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%;scroll-padding-top:4.5rem}
body{margin:0;background:var(--fondo);color:var(--tinta);font:16px/1.5 var(--sans)}
.envoltura{max-width:var(--ancho);margin:0 auto;padding:0 var(--margen)}
.saltar{position:absolute;left:-999px}.saltar:focus{left:1rem;top:1rem;z-index:20;background:var(--fondo);color:var(--tinta);padding:.6rem 1rem}
:focus-visible{outline:3px solid var(--marca);outline-offset:3px}
.medallon h1{margin:0}
.barra{position:sticky;top:0;z-index:10}
.barra .envoltura{display:flex;gap:.5rem;align-items:center;padding-top:.4rem;padding-bottom:.4rem}
nav.secciones{display:flex;gap:.15rem;overflow-x:auto;flex:1;min-width:0;scrollbar-width:none;margin-left:-.7rem;padding-right:2rem;
-webkit-mask-image:linear-gradient(90deg,#000 calc(100% - 2rem),transparent);mask-image:linear-gradient(90deg,#000 calc(100% - 2rem),transparent)}
nav.secciones::-webkit-scrollbar{display:none}
nav.secciones a{position:relative;white-space:nowrap;text-decoration:none;padding:0 .7rem;min-height:44px;display:inline-flex;align-items:center;transition:color .2s ease}
nav.secciones a::after{content:"";position:absolute;left:.7rem;right:.7rem;bottom:.35rem;transform:scaleX(0);transform-origin:left;transition:transform .25s var(--ease-out)}
nav.secciones a.activa::after{transform:scaleX(1)}
nav.secciones a[hidden]{display:none}
button{font:inherit;cursor:pointer;color:inherit}
.btn-filtro{flex:none;display:inline-flex;align-items:center;gap:.5rem;min-height:44px;padding:0 1.1rem;transition:transform .12s var(--ease-out),filter .15s ease}
.btn-filtro:active{transform:scale(.96)}
@media (hover:hover) and (pointer:fine){.btn-filtro:hover{filter:brightness(1.07)}}
.cuenta{display:none;min-width:1.4rem;height:1.4rem;padding:0 .35rem;border-radius:999px;font:700 .8rem/1.4rem var(--sans);letter-spacing:0;text-align:center}
.btn-filtro[data-n]:not([data-n="0"]) .cuenta{display:inline-block}
.resumen{margin:1.25rem 0 0;padding:.85rem 1rem;border-radius:10px;display:flex;gap:1rem;align-items:center;justify-content:space-between;flex-wrap:wrap}
.resumen[hidden]{display:none}
.resumen button{background:none;border:0;text-decoration:underline;text-underline-offset:3px;min-height:44px;padding:0 .25rem}
section.sec[hidden]{display:none}
section.sec:first-of-type .banda{margin-top:1.25rem}
ul.platos{list-style:none;margin:0;padding:0}
.plato{display:grid;grid-template-rows:1fr;border-bottom:1px solid var(--linea);transition:grid-template-rows .28s var(--ease-out),opacity .2s ease,visibility 0s}
.plato-in{min-height:0;overflow:hidden}
.plato-c{padding:1rem 0}
.plato.oculto{grid-template-rows:0fr;opacity:0;visibility:hidden;border-bottom-width:0;transition:grid-template-rows .28s var(--ease-out),opacity .18s ease,visibility 0s .28s,border-bottom-width 0s .28s}
.fila{display:flex;gap:1rem;align-items:baseline}
.plato h3{margin:0;flex:1}
.pre{white-space:nowrap;font-variant-numeric:tabular-nums}
.desc{margin:.25rem 0 0;color:var(--suave)}
.alg,.sin-alg,.trz{margin:.55rem 0 0}
.alg{display:flex;flex-wrap:wrap;align-items:center;gap:.4rem .75rem}
.alg ul{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:.45rem .9rem}
.alg li{display:inline-flex;align-items:center;gap:.4rem}
.ico{flex:none;width:1.75rem;height:1.75rem;padding:.3rem;border-radius:50%;background:var(--c);color:var(--ci)}
.opciones .ico{width:2rem;height:2rem}
@media (max-width:22.5rem){dialog{width:calc(100% - 1rem)}dialog form{padding:1.1rem .85rem}dialog .opciones{gap:.35rem;grid-template-columns:1fr}dialog .opciones label{min-height:42px}dialog .opciones label{padding:.35rem 1rem .35rem .45rem;gap:.4rem;font-size:.92rem}dialog .opciones .ico{width:1.6rem;height:1.6rem;padding:.25rem}}
@media (min-width:64rem){:root{--ancho:70rem}ul.platos{display:grid;grid-template-columns:1fr 1fr;column-gap:3.5rem}.opciones{grid-template-columns:1fr 1fr 1fr}dialog{max-width:44rem}}
.trz,.aviso{display:flex;gap:.5rem;align-items:center}
.marca{flex:none;display:inline-grid;place-items:center;font-weight:700;font-family:var(--sans)}
.aviso{display:none;margin:.65rem 0 0;padding:.5rem .7rem;border-left:3px solid var(--aviso);background:var(--panel);color:var(--aviso);font-weight:600;font-size:.92rem}
.plato.ojo .aviso{display:flex;transition:opacity .22s ease,transform .22s var(--ease-out)}
@starting-style{.plato.ojo .aviso{opacity:0;transform:translateY(-4px)}}
.plato.ojo .trz{display:none}
dialog{border:0;padding:0;max-width:32rem;width:calc(100% - 2rem);background:var(--fondo);color:var(--tinta);
opacity:1;transform:none;transition:opacity .2s var(--ease-out),transform .22s var(--ease-out),overlay .2s allow-discrete,display .2s allow-discrete}
dialog:not([open]){opacity:0;transform:scale(.96) translateY(10px);transition-duration:.15s}
@starting-style{dialog[open]{opacity:0;transform:scale(.96) translateY(10px)}}
dialog::backdrop{background:rgb(10 12 20/.5);opacity:1;transition:opacity .2s ease,overlay .2s allow-discrete,display .2s allow-discrete}
dialog:not([open])::backdrop{opacity:0}
@starting-style{dialog[open]::backdrop{opacity:0}}
dialog form{padding:1.5rem}
dialog h2{margin:0 0 .35rem}
dialog p{margin:0 0 1rem;color:var(--suave)}
.opciones{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.5rem;margin:0 0 1.25rem;padding:0;border:0}
.opciones label{display:flex;gap:.6rem;align-items:center;min-height:46px;padding:.4rem .75rem;border:1.5px solid var(--linea);cursor:pointer;
transition:background-color .15s ease,border-color .15s ease,color .15s ease,transform .1s var(--ease-out)}
.opciones label:active{transform:scale(.97)}
.opciones label{position:relative;padding-right:1.15rem;gap:.5rem}
.opciones label span{min-width:0;hyphens:auto;overflow-wrap:break-word}
.opciones input{position:absolute;opacity:0;width:1px;height:1px;margin:0;pointer-events:none}
.opciones label:has(input:focus-visible){outline:3px solid var(--marca);outline-offset:2px}
.opciones label::after{content:"";position:absolute;right:.45rem;top:.35rem;width:.32rem;height:.6rem;border:solid currentColor;border-width:0 2.5px 2.5px 0;transform:rotate(45deg) scale(.6);opacity:0;transition:opacity .15s ease,transform .18s var(--ease-out)}
.opciones label:has(input:checked)::after{opacity:1;transform:rotate(45deg) scale(1)}
.acciones{display:flex;gap:.5rem;justify-content:flex-end}
.acciones button{min-height:44px;padding:0 1.15rem;border-radius:999px;border:1.5px solid var(--linea);background:transparent;transition:transform .12s var(--ease-out)}
.acciones button:active{transform:scale(.96)}
footer.pie{margin:3rem 0 2.5rem;padding-top:1rem;font-size:.875rem;color:var(--suave)}
footer.pie p{margin:.3rem 0}
.entra{animation:entra .5s var(--ease-out) both;animation-delay:calc(var(--i,0) * 70ms)}
@keyframes entra{from{opacity:0;transform:translateY(10px) scale(.98)}}
@media (prefers-reduced-motion:reduce){
.entra{animation-name:aparece}
@keyframes aparece{from{opacity:0}}
.plato,.plato.oculto{transition:opacity .15s ease,visibility 0s}
dialog,dialog:not([open]){transform:none}
@starting-style{dialog[open]{transform:none}.plato.ojo .aviso{transform:none}}
nav.secciones a::after,.btn-filtro,.opciones label,.acciones button{transition:none}
}
`;

// Comportamiento: filtro, recuerdo de la elección y sección activa. Sin JS la carta se lee entera.
const JS = `
(()=>{const d=document.getElementById('filtro'),f=d.querySelector('form'),b=document.querySelector('.btn-filtro'),c=b.querySelector('.cuenta'),r=document.getElementById('resumen'),rt=r.querySelector('.resumen-txt');
const N=JSON.parse(document.getElementById('nombres').textContent);const K='carta-alergenos:'+location.pathname;
const lista=s=>s?s.split(' '):[];const y=(xs,k)=>xs.length<2?xs.join(''):xs.slice(0,-1).join(', ')+' '+k+' '+xs[xs.length-1];
const quieto=matchMedia('(prefers-reduced-motion: reduce)');
function aplicar(sel){let oc=0,oj=0;
for(const p of document.querySelectorAll('.plato')){const malA=lista(p.dataset.a).filter(x=>sel.includes(x)),malT=lista(p.dataset.t).filter(x=>sel.includes(x));
p.classList.toggle('oculto',malA.length>0);if(malA.length)oc++;
const ojo=!malA.length&&malT.length>0;p.classList.toggle('ojo',ojo);
if(ojo){oj++;p.querySelector('.aviso-txt').textContent='Ojo: puede contener trazas de '+y(malT.map(x=>N[x].toLowerCase()),'y')}}
setTimeout(()=>{for(const s of document.querySelectorAll('section.sec')){const vacia=!s.querySelector('.plato:not(.oculto)');s.hidden=vacia;const a=document.querySelector('nav.secciones a[href="#'+s.id+'"]');if(a)a.hidden=vacia}},quieto.matches?0:300);
if(String(sel.length)!==b.dataset.n&&sel.length&&!quieto.matches)c.animate([{transform:'scale(.6)'},{transform:'scale(1)'}],{duration:180,easing:'cubic-bezier(0.23,1,0.32,1)'});
b.dataset.n=sel.length;c.textContent=sel.length;
b.setAttribute('aria-label',sel.length?'Alérgenos: '+sel.length+' seleccionados':'Filtrar por alérgenos');
if(sel.length){r.hidden=false;rt.textContent='Sin '+y(sel.map(x=>N[x].toLowerCase()),'ni')+': ocultamos '+oc+(oc===1?' plato':' platos')+(oj?' y te avisamos de '+oj+' con posibles trazas':'')+'.'}else r.hidden=true;
try{localStorage.setItem(K,JSON.stringify(sel))}catch{}}
b.addEventListener('click',()=>d.showModal());
d.addEventListener('click',e=>{if(e.target===d)d.close()});
f.addEventListener('submit',e=>{e.preventDefault();aplicar([...f.querySelectorAll('input:checked')].map(i=>i.value));d.close()});
const quitar=()=>{f.reset();aplicar([]);d.close()};
f.querySelector('.limpiar').addEventListener('click',quitar);r.querySelector('button').addEventListener('click',quitar);
let g=[];try{g=JSON.parse(localStorage.getItem(K)||'[]').filter(x=>N[x])}catch{}
for(const i of f.querySelectorAll('input'))i.checked=g.includes(i.value);
b.hidden=false;if(g.length)aplicar(g);
const nav=document.querySelector('nav.secciones');const enlaces=new Map([...nav.querySelectorAll('a')].map(a=>[a.hash.slice(1),a]));
const io=new IntersectionObserver(es=>{for(const e of es){if(!e.isIntersecting)continue;for(const a of enlaces.values())a.classList.remove('activa');const a=enlaces.get(e.target.id);if(a){a.classList.add('activa');nav.scrollTo({left:a.offsetLeft-nav.offsetLeft-12,behavior:quieto.matches?'auto':'smooth'})}}},{rootMargin:'-20% 0px -70% 0px'});
document.querySelectorAll('section.sec').forEach(s=>io.observe(s));})();
`;

export function paginaCarta(carta, { nombre, subtitulo = '', color = '#b8322a', estilo = 'lata', actualizado }) {
  if (!colorValido(color)) throw new Error(`Color no válido: «${color}» (usa hex, por ejemplo #b8322a)`);
  if (!ESTILOS[estilo]) throw new Error(`Estilo «${estilo}» no existe. Elige: ${NOMBRES_ESTILO.join(', ')}`);
  const e = ESTILOS[estilo];
  const secs = carta.secciones.map((s, i) => ({ ...s, id: slug(s.nombre, i), n: i + 1 }));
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
<div class="barra entra" style="--i:2"><div class="envoltura">
  <nav class="secciones" aria-label="Secciones de la carta">${secs.map((s) => `<a href="#${s.id}"><span class="n">Nº${s.n}</span>${esc(s.nombre)}</a>`).join('')}</nav>
  <button type="button" class="btn-filtro" data-n="0" hidden aria-haspopup="dialog" aria-label="Filtrar por alérgenos">Alérgenos<span class="cuenta" aria-hidden="true"></span></button>
</div></div>
<main id="carta" class="envoltura entra" style="--i:3">
  <div id="resumen" class="resumen" role="status" hidden><span class="resumen-txt"></span><button type="button">Quitar filtro</button></div>
${secs.map((s) => `  <section class="sec" id="${s.id}" aria-labelledby="${s.id}-t">
    <div class="banda"><span class="n">Nº ${s.n}</span><h2 id="${s.id}-t">${esc(s.nombre)}</h2></div>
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
    <p>Ocultamos los platos que lo contienen y te avisamos de las posibles trazas.</p>
    <fieldset class="opciones"><legend class="saltar">Alérgenos</legend>
${ALERGENOS.map((a) => `      <label><input type="checkbox" name="a" value="${a.id}">${icono(a.id)}<span>${esc(a.nombre)}</span></label>`).join('\n')}
    </fieldset>
    <div class="acciones"><button type="button" class="limpiar">Quitar filtro</button><button class="ok">Aplicar</button></div>
  </form>
</dialog>
<script type="application/json" id="nombres">${JSON.stringify(NOMBRE).replace(/</g, '\\u003c')}</script>
<script>${JS}</script>
</body>
</html>
`;
}

/** Archivos de letra que necesita un estilo (para copiarlos junto a la carta). */
export const fuentesDe = (estilo) => ESTILOS[estilo]?.fuentes.map((f) => f.archivo) ?? [];
