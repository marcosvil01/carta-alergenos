// Genera la web de demostración (GitHub Pages): los tres estilos con la carta de ejemplo y una portada.
// Uso: node scripts/demo.js [carpeta] [url base]
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync, rmSync, copyFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ESTILOS, NOMBRES_ESTILO } from '../src/estilos.js';

const dir = resolve(process.argv[2] ?? 'sitio');
const base = (process.argv[3] ?? 'https://marcosvil01.github.io/carta-alergenos/').replace(/\/?$/, '/');
const BIN = fileURLToPath(new URL('../bin/carta-alergenos.js', import.meta.url));
// Datos de la demo (con fotos y menú del día): docs/demo, fuera del paquete de npm.
const CSV = fileURLToPath(new URL('../docs/demo/carta.csv', import.meta.url));
const MENU = fileURLToPath(new URL('../docs/demo/menu-del-dia.csv', import.meta.url));

const COLOR = { lata: '#b8322a', pizarra: '#ecc94b', clasica: '#1f6f5c' };
const DESC = {
  lata: 'Etiqueta de conserva antigua: tintas planas, medallón y cinta. Para tabernas y casas con historia.',
  pizarra: 'Escrita a tiza, como la del bar. Las descripciones van en letra de imprenta para leerse bien.',
  clasica: 'Blanca y limpia, con el color del local. Para restaurantes y cafeterías que no quieren ruido.',
};

rmSync(dir, { recursive: true, force: true });
for (const e of NOMBRES_ESTILO) {
  const r = spawnSync(process.execPath, [BIN, CSV, '--nombre', 'Casa Ejemplo', '--subtitulo', 'Cocina de mercado',
    '--estilo', e, '--color', COLOR[e], '--url', base + e + '/', '--salida', join(dir, e),
    '--menu-dia', MENU, '--precio-menu', '13,50', '--menu-incluye', 'Incluye pan, bebida y postre o café',
    '--nota', 'Fotos de ejemplo de Wikimedia Commons (CC BY, CC BY-SA y CC0): créditos en el repositorio, docs/demo/CREDITOS.md.'], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(r.stderr);
}

const DISPOSITIVOS = [['movil', 'Móvil', 390, 780], ['tablet', 'Tablet', 820, 1100], ['pc', 'Ordenador', 1280, 800]];
const datos = JSON.stringify({ estilos: Object.fromEntries(NOMBRES_ESTILO.map((e) => [e, { nombre: ESTILOS[e].nombre, desc: DESC[e] }])), dispositivos: DISPOSITIVOS });

mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, '.nojekyll'), '');
// El esquema del formato común se publica en la dirección de su $id.
mkdirSync(join(dir, 'formato'), { recursive: true });
copyFileSync(fileURLToPath(new URL('../formato/carta-1.schema.json', import.meta.url)), join(dir, 'formato', 'carta-1.schema.json'));
writeFileSync(join(dir, 'index.html'), `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>carta-alergenos · demostración</title>
<meta name="description" content="Carta con los 14 alérgenos para restaurantes, generada desde un Excel. Tres estilos, en móvil, tablet u ordenador.">
<link rel="icon" href="data:,">
<style>
*{box-sizing:border-box}
:root{--ease:cubic-bezier(0.23,1,0.32,1)}
body{margin:0;background:#e9e7e1;color:#18191c;font:16px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
.cab,.mandos,footer{max-width:110rem;margin:0 auto;padding:0 clamp(1rem,3vw,2.5rem)}
.cab{padding-top:2.5rem;display:flex;gap:1rem 3rem;align-items:flex-end;justify-content:space-between;flex-wrap:wrap}
h1{font-size:clamp(1.7rem,3.4vw,2.5rem);line-height:1.08;margin:0;letter-spacing:-.025em;max-width:22ch}
.cab p{max-width:40rem;margin:0;color:#4b4d52}
.mandos{position:sticky;top:0;z-index:5;display:flex;flex-wrap:wrap;gap:.75rem 1.5rem;align-items:center;padding-top:1rem;padding-bottom:1rem;background:color-mix(in srgb,#e9e7e1 88%,transparent);backdrop-filter:blur(10px)}
.grupo{display:inline-flex;padding:4px;border-radius:999px;background:#d9d6cd;gap:2px}
.grupo button{font:600 .95rem/1 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;border:0;background:transparent;color:#3a3b3f;padding:.6rem 1rem;border-radius:999px;cursor:pointer;min-height:40px;transition:background-color .15s ease,color .15s ease,transform .1s var(--ease)}
.grupo button:active{transform:scale(.96)}
.grupo button[aria-pressed="true"]{background:#18191c;color:#fff}
@media (hover:hover) and (pointer:fine){.grupo button:not([aria-pressed="true"]):hover{background:#cbc7bc}}
.ancho{font:600 .9rem/1 ui-monospace,Consolas,monospace;color:#4b4d52;min-width:7ch}
.enlaces{margin-left:auto;display:flex;gap:1rem;flex-wrap:wrap;font-size:.95rem}
.enlaces a{color:#18191c;text-underline-offset:3px}
.escena{display:flex;justify-content:center;gap:clamp(1rem,2vw,2rem);padding:1rem clamp(1rem,3vw,2.5rem) 2rem;overflow:hidden}
.puesto{display:flex;flex-direction:column;align-items:center;gap:.75rem;min-width:0}
.puesto h2{margin:0;font-size:1rem;font-weight:650}
.puesto h2 small{display:block;font-weight:400;color:#5b5d62;font-size:.88rem;max-width:34ch;text-align:center}
.marco{position:relative;background:#18191c;padding:var(--bisel);border-radius:var(--radio);box-shadow:0 30px 60px -30px rgb(0 0 0/.5);transition:width .35s var(--ease),height .35s var(--ease),border-radius .35s var(--ease)}
.marco.arrastrando{transition:none}
.pantalla{width:100%;height:100%;overflow:hidden;border-radius:calc(var(--radio) - var(--bisel));background:#fff}
iframe{display:block;border:0;transform-origin:0 0;background:#fff}
.asa{position:absolute;top:50%;right:-22px;width:18px;height:64px;margin-top:-32px;border:0;border-radius:9px;background:#18191c;cursor:ew-resize;touch-action:none;display:grid;place-items:center;padding:0}
.asa::before{content:"";width:3px;height:26px;border-radius:2px;background:#8b8d93;box-shadow:5px 0 0 #8b8d93}
.asa:focus-visible{outline:3px solid #b8322a;outline-offset:3px}
.pista{text-align:center;color:#5b5d62;font-size:.9rem;margin:0 0 .5rem}
footer{padding-bottom:3rem;color:#5b5d62;font-size:.95rem}
code{font:.88rem ui-monospace,Consolas,monospace;background:#dbd8cf;padding:.15rem .45rem;border-radius:4px;overflow-wrap:anywhere}
@media (prefers-reduced-motion:reduce){.marco,.grupo button{transition:none}}
@media (max-width:700px){
.mandos{position:static}.grupo button{padding:.55rem .75rem}
#g-disp,.ancho,.pista,.asa,.puesto h2,[data-v="todos"]{display:none}
.escena{padding:0 0 1.5rem}.puesto{width:100%}
.marco{width:100%!important;padding:0;border-radius:0;box-shadow:none;border-block:1px solid #cbc7bc}
.pantalla{border-radius:0}
iframe{width:100%!important;transform:none!important}
}
</style>
</head>
<body>
<header class="cab">
  <h1>Carta con alérgenos, desde un Excel</h1>
  <p>El restaurante rellena una hoja con sus platos y sus alérgenos; <code>carta-alergenos</code> genera la carta para el QR de la mesa, la tabla para imprimir y el código QR. Con fotos de cada plato, ficha que se abre y se desliza, y menú del día. Marca lo que no puedes comer: oculta esos platos y avisa de las trazas.</p>
</header>
<div class="mandos" role="toolbar" aria-label="Opciones de la demostración">
  <div class="grupo" id="g-estilo" aria-label="Estilo">${NOMBRES_ESTILO.map((e) => `<button type="button" data-v="${e}">${ESTILOS[e].nombre}</button>`).join('')}<button type="button" data-v="todos">Los tres</button></div>
  <div class="grupo" id="g-disp" aria-label="Dispositivo">${DISPOSITIVOS.map(([id, n]) => `<button type="button" data-v="${id}">${n}</button>`).join('')}</div>
  <span class="ancho" id="ancho" aria-live="polite"></span>
  <div class="enlaces" id="enlaces"></div>
</div>
<p class="pista">Arrastra el asa del lateral para estirar la pantalla.</p>
<main class="escena" id="escena"></main>
<footer>
  <p>Restaurante y platos de ejemplo, inventados. Fotos de Wikimedia Commons (CC BY, CC BY-SA y CC0): <a href="https://github.com/marcosvil01/carta-alergenos/blob/main/docs/demo/CREDITOS.md">créditos</a>. Código abierto, licencia MIT: <a href="https://github.com/marcosvil01/carta-alergenos">github.com/marcosvil01/carta-alergenos</a>. Uso: <code>npx carta-alergenos carta.csv --nombre "Tu bar" --estilo lata</code></p>
</footer>
<script>
(()=>{const D=${datos};const esc=document.getElementById('escena'),gE=document.getElementById('g-estilo'),gD=document.getElementById('g-disp'),ancho=document.getElementById('ancho'),enl=document.getElementById('enlaces');
const MIN=320,MAX=1600;const q=new URLSearchParams(location.hash.slice(1));
let estilo=q.get('estilo')||(innerWidth>=1500?'todos':'lata');if(!D.estilos[estilo]&&estilo!=='todos')estilo='lata';
let disp=D.dispositivos.find(d=>d[0]===q.get('disp'))||D.dispositivos[0];let w=+q.get('w')||disp[2];
const alto=()=>disp[3];
function guardar(){history.replaceState(null,'','#estilo='+estilo+'&disp='+disp[0]+'&w='+w)}
function montar(){const lista=estilo==='todos'?Object.keys(D.estilos):[estilo];
esc.innerHTML=lista.map(e=>'<section class="puesto"><div class="marco"><div class="pantalla"><iframe src="'+e+'/" title="Carta de ejemplo, estilo '+D.estilos[e].nombre+'"></iframe></div><button class="asa" type="button" aria-label="Ancho de pantalla: arrastra o usa las flechas"></button></div><h2>'+D.estilos[e].nombre+'<small>'+D.estilos[e].desc+'</small></h2></section>').join('');
const e1=lista.length===1?lista[0]:'lata';enl.innerHTML='<a href="'+e1+'/">Abrir a pantalla completa</a><a href="'+e1+'/alergenos.html">Tabla para imprimir</a><a href="'+e1+'/qr.svg">Código QR</a>';
for(const b of gE.children)b.setAttribute('aria-pressed',b.dataset.v===estilo);
for(const b of esc.querySelectorAll('.asa'))asa(b);medir()}
function medir(){if(innerWidth<=700){if(estilo==='todos'){estilo='lata';montar();return}
for(const m of esc.querySelectorAll('.marco')){m.style.height=Math.max(480,innerHeight-80)+'px';m.querySelector('iframe').style.height='100%'}return}for(const b of gD.children)b.setAttribute('aria-pressed',b.dataset.v===disp[0]&&w===disp[2]);
const n=esc.children.length,gap=parseFloat(getComputedStyle(esc).columnGap)||0;
const libreW=(esc.clientWidth-parseFloat(getComputedStyle(esc).paddingLeft)*2-gap*(n-1))/n-28;const h=alto();
const libreH=Math.max(420,innerHeight-esc.offsetTop-90);const bisel=w<600?12:w<1000?14:10;
const s=Math.min(1,libreW/(w+bisel*2),libreH/(h+bisel*2));
for(const m of esc.querySelectorAll('.marco')){m.style.setProperty('--bisel',bisel*s+'px');m.style.setProperty('--radio',(w<600?40:w<1000?28:12)*s+'px');
m.style.width=(w+bisel*2)*s+'px';m.style.height=(h+bisel*2)*s+'px';const f=m.querySelector('iframe');f.style.width=w+'px';f.style.height=h+'px';f.style.transform='scale('+s+')'}
ancho.textContent=w+' px'+(s<1?' · al '+Math.round(s*100)+' %':'');guardar()}
function asa(b){let x0,w0,s0;b.addEventListener('pointerdown',e=>{b.setPointerCapture(e.pointerId);x0=e.clientX;w0=w;s0=b.parentElement.querySelector('iframe').getBoundingClientRect().width/w;esc.querySelectorAll('.marco').forEach(x=>x.classList.add('arrastrando'))});
b.addEventListener('pointermove',e=>{if(!b.hasPointerCapture(e.pointerId))return;w=Math.round(Math.min(MAX,Math.max(MIN,w0+(e.clientX-x0)*2/s0)));medir()});
const fin=()=>esc.querySelectorAll('.marco').forEach(x=>x.classList.remove('arrastrando'));b.addEventListener('pointerup',fin);b.addEventListener('pointercancel',fin);
b.addEventListener('keydown',e=>{const d={ArrowLeft:-10,ArrowRight:10,ArrowDown:-10,ArrowUp:10}[e.key];if(!d)return;e.preventDefault();w=Math.min(MAX,Math.max(MIN,w+(e.shiftKey?d*5:d)));medir()})}
gE.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;estilo=b.dataset.v;montar()});
gD.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;disp=D.dispositivos.find(d=>d[0]===b.dataset.v);w=disp[2];medir()});
addEventListener('resize',medir);montar()})();
</script>
</body>
</html>
`);
console.log('Demo en ' + dir);
