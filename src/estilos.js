// Los tres estilos de carta. Cada uno: letras que necesita y CSS propio sobre la base común.
// El color del local (--acento) llega ya validado; --sobre es el texto legible encima.
import { contraste } from './util.js';

const fuente = (familia, peso, archivo) => ({ familia, peso, archivo });

export const ESTILOS = {
  // Etiqueta litografiada de lata de conservas: cuatro tintas planas, sin degradados.
  lata: {
    nombre: 'Lata de conservas',
    fuentes: [
      fuente('Alfa Slab One', 400, 'AlfaSlabOne-Regular.ttf'),
      fuente('Barlow Condensed', 600, 'barlow-condensed-600.woff2'),
      fuente('Barlow Condensed', 700, 'barlow-condensed-700.woff2'),
    ],
    variables(acento) {
      // El nombre y las etiquetas usan el color del local solo si se lee sobre el papel.
      const sobrePapel = contraste(acento, '#f6f2ea') >= 4.5 ? acento : '#1f2d5c';
      return `--fondo:#f6f2ea;--tinta:#1f2d5c;--suave:#4f5677;--linea:#d8d0bf;--oro:#c9952e;--marca:${sobrePapel};--panel:#fffdf8;--chip:transparent;--aviso:#8a4b00;`;
    },
    oscuro: '--fondo:#121831;--tinta:#efe8d8;--suave:#b7b9c9;--linea:#2c3558;--oro:#d9a43b;--marca:#f1c45a;--panel:#1a2142;--aviso:#f5b847;',
    css: `
body{font-family:var(--sans)}
.cab{background:var(--acento);color:var(--sobre);padding:1.5rem 1.25rem 1.75rem;position:relative;isolation:isolate}
.cab::before{content:"";position:absolute;inset:.5rem;border:2px solid var(--oro);outline:1px solid var(--oro);outline-offset:4px;pointer-events:none}
.medallon{margin:.5rem auto 0;max-width:min(25rem,100%);aspect-ratio:1.9;border-radius:50%;background:var(--fondo);color:var(--tinta);display:grid;place-items:center;text-align:center;padding:1rem 1.5rem;border:3px solid var(--oro);box-shadow:0 0 0 6px var(--acento),0 0 0 8px var(--oro)}
.medallon .pre,.medallon .post{display:block;font:700 .72rem/1 var(--et);letter-spacing:.28em;text-transform:uppercase}
.medallon h1{font:400 clamp(1.7rem,7vw,2.6rem)/1.02 var(--display);color:var(--marca);margin:.4rem 0;text-wrap:balance}
.cinta{position:relative;margin:1.1rem auto 0;width:max-content;max-width:calc(100% - 3.5rem);background:#1f2d5c;color:#f6f2ea;padding:.45rem 1rem;font:600 .9rem/1.2 var(--et);letter-spacing:.18em;text-transform:uppercase;text-align:center}
.cinta::before,.cinta::after{content:"";position:absolute;top:.35rem;bottom:-.35rem;width:1.1rem;background:#16214a;z-index:-1;clip-path:polygon(0 0,100% 0,100% 100%,0 100%,35% 50%)}
.cinta::before{left:-.85rem}.cinta::after{right:-.85rem;transform:scaleX(-1)}
.barra{background:var(--fondo);border-bottom:2px solid var(--tinta)}
nav.secciones a{font:600 .95rem/1 var(--et);letter-spacing:.12em;text-transform:uppercase;color:var(--suave)}
nav.secciones a .n{color:var(--oro);margin-right:.35em}
nav.secciones a.activa{color:var(--tinta)}
nav.secciones a::after{background:var(--marca);height:3px}
.btn-filtro{background:var(--oro);color:#1f2d5c;border-radius:999px;font:700 .95rem/1 var(--et);letter-spacing:.14em;text-transform:uppercase;box-shadow:inset 0 0 0 2px var(--oro),inset 0 0 0 3.5px #1f2d5c;border:0}
.cuenta{background:#1f2d5c;color:#f6f2ea}
.banda{margin:2.25rem calc(-1 * var(--margen)) .25rem;background:#1f2d5c;color:#f6f2ea;display:flex;align-items:baseline;gap:.75rem;padding:.7rem var(--margen);border-block:4px double var(--oro)}
.banda .n{font:700 .8rem/1 var(--et);letter-spacing:.2em;color:var(--oro)}
.banda h2{font:400 1.55rem/1.1 var(--display);letter-spacing:.01em}
.plato h3{font:700 1.3rem/1.15 var(--et);letter-spacing:.01em}
.pre{font:700 1.2rem/1 var(--et);color:var(--tinta)}
.alg,.sin-alg{font:600 .85rem/1.35 var(--et);letter-spacing:.1em;text-transform:uppercase;color:var(--tinta)}
.et{color:var(--marca);font-weight:700;margin-right:.6em}
.alg .et{flex-basis:100%}
.trz{font:600 .85rem/1.35 var(--et);letter-spacing:.1em;text-transform:uppercase;color:var(--suave)}
.marca{border:1.5px solid currentColor;border-radius:50%;width:1.25rem;height:1.25rem;font-size:.75rem;letter-spacing:0}
.filtros{background:var(--fondo);border-bottom:2px solid var(--tinta)}
.filtros-t,.resumen{font-family:var(--et);font-size:1rem;letter-spacing:.04em}
.chip{font:600 .95rem/1 var(--et);letter-spacing:.08em;text-transform:uppercase;border-radius:4px;background:var(--panel)}
.filtros-pie button{font:700 .95rem/1 var(--et);letter-spacing:.1em;text-transform:uppercase}
.mini-marco{border-radius:3px;box-shadow:0 0 0 2px var(--fondo),0 0 0 3.5px var(--oro)}
dialog.hoja{border-top:6px double var(--oro)}
.hoja h2{font:400 1.7rem/1.1 var(--display);color:var(--marca)}
.hoja-foto{border-bottom:4px double var(--oro)}
.hoja-nav button{font:700 .95rem/1 var(--et);letter-spacing:.1em;text-transform:uppercase}
.menu-dia{border:2px solid var(--oro);outline:1px solid var(--oro);outline-offset:3px;padding:0 var(--margen) .5rem;margin-inline:.25rem}
.menu-dia .banda{margin:0 calc(-1 * var(--margen)) 0;background:var(--acento);color:var(--sobre)}
.menu-dia .banda .n{color:var(--sobre)}
.menu-precio{font:400 2rem/1 var(--display);color:var(--marca)}
.menu-incluye{font:600 1rem/1.3 var(--et);letter-spacing:.06em;text-transform:uppercase}
.menu-sub{font:700 1rem/1 var(--et);letter-spacing:.22em;color:var(--oro)}
footer.pie{border-top:4px double var(--oro)}
`,
  },

  // Pizarra de bar escrita a tiza. Las descripciones van en letra de imprenta para leerse al sol.
  pizarra: {
    nombre: 'Pizarra de bar',
    fuentes: [fuente('Kalam', 400, 'kalam-400.woff2'), fuente('Kalam', 700, 'kalam-700.woff2')],
    variables(acento) {
      const tiza = contraste(acento, '#20262a') >= 4.5 ? acento : '#ecc94b';
      return `--fondo:#20262a;--tinta:#efeee8;--suave:#c4c6c2;--linea:rgb(239 238 232/.22);--tiza:${tiza};--marca:${tiza};--chip:transparent;--verde:#9fd0ae;--panel:#2a3135;--aviso:#ffb86b;`;
    },
    oscuro: '',
    css: `
html{background:#5b3a22}
body{background:radial-gradient(120% 60% at 20% 0%,#2b3236 0%,#20262a 55%) #20262a;color:var(--tinta);max-width:74rem;margin:0 auto;box-shadow:0 0 0 10px #6b4428,0 0 0 12px #4a2c17;min-height:100vh}
.cab{text-align:center;padding:2.5rem 1.25rem 1rem}
.medallon .pre,.medallon .post{display:none}
.medallon h1{font:700 clamp(2.4rem,11vw,3.2rem)/1 var(--mano);letter-spacing:.01em}
.cinta{margin:.5rem 0 0;font:400 1.2rem/1.2 var(--mano);color:var(--verde)}
.barra{background:#20262a;border-bottom:2px dashed var(--linea)}
nav.secciones a{font:700 1.15rem/1 var(--mano);color:var(--suave)}
nav.secciones a .n{display:none}
nav.secciones a.activa{color:var(--tinta)}
nav.secciones a::after{background:var(--tiza);height:2px;border-radius:2px}
.btn-filtro{background:transparent;color:var(--tiza);border:2px solid var(--tiza);border-radius:255px 18px 225px 18px/18px 225px 18px 255px;font:700 1.15rem/1 var(--mano)}
.cuenta{background:var(--tiza);color:#20262a}
.banda{margin:2.25rem 0 .25rem;padding-bottom:.35rem;border-bottom:2px dashed var(--linea)}
.banda .n{display:none}
.banda h2{font:700 2rem/1.1 var(--mano);color:var(--tiza)}
.plato h3{font:700 1.4rem/1.15 var(--mano)}
.pre{font:700 1.35rem/1 var(--mano);color:var(--tiza)}
.desc{color:var(--suave)}
.alg,.sin-alg,.trz{font:400 1.08rem/1.3 var(--mano);color:var(--verde)}
.ico{background:none;padding:.22rem;border:1.5px solid currentColor;color:color-mix(in srgb,var(--c) 40%,#fff)}
.et{display:none}
.sin-alg .et{display:inline}
.trz{color:var(--suave)}
.marca{border:1.5px solid currentColor;border-radius:50%;width:1.35rem;height:1.35rem;font-size:.85rem}
.filtros{background:#20262a;border-bottom:2px dashed var(--linea)}
.filtros-t{font-family:var(--mano);font-size:1.05rem}
.resumen{font-family:var(--mano);font-size:1.1rem;color:var(--tiza)}
.chip{font:700 1.05rem/1 var(--mano);background:transparent;border-style:dashed}
.chip[aria-pressed="true"]{background:var(--tiza);color:#20262a;border-color:var(--tiza);border-style:solid}
.chip-ico::after{box-shadow:none}
.filtros-pie button{font:700 1.1rem/1 var(--mano)}
.plato-c:hover,.plato-c:active{background:rgb(255 255 255/.04)}
.mini-marco{border-radius:2px;background:#efeee8;padding:4px 4px 12px;height:6.25rem;transform:rotate(2deg);box-shadow:0 4px 10px rgb(0 0 0/.4)}
.mini{border-radius:1px}
dialog.hoja{background:#262d31;border-top:2px dashed var(--linea)}
.hoja h2{font:700 2rem/1.05 var(--mano)}
.hoja .pre{font-size:1.6rem}
.hoja-nav{background:rgb(38 45 49/.92)}
.hoja-nav button{font:700 1.1rem/1 var(--mano);border-style:dashed}
.menu-dia{border:2px dashed var(--tiza);border-radius:6px;padding:0 var(--margen) .5rem;transform:rotate(-.4deg)}
.menu-dia .banda{margin-top:.75rem;border-bottom:0}
.menu-precio{font:700 2.2rem/1 var(--mano);color:var(--tiza)}
.menu-incluye{font-family:var(--mano);font-size:1.1rem;color:var(--verde)}
.menu-sub{font:700 1.3rem/1 var(--mano);letter-spacing:.02em;text-transform:none;color:var(--verde);text-decoration:underline;text-decoration-style:wavy;text-underline-offset:6px;text-decoration-thickness:1px}
`,
  },

  // Carta QR clásica: blanca, limpia, el color del local en botones y detalles.
  clasica: {
    nombre: 'Clásica',
    fuentes: [],
    variables(acento) {
      const enTexto = contraste(acento, '#ffffff') >= 4.5 ? acento : '#141414';
      return `--fondo:#ffffff;--tinta:#141414;--suave:#5c5c5c;--linea:#ebebeb;--chip:#f3f3f1;--marca:${enTexto};--panel:#f6f6f4;--aviso:#9a3b00;`;
    },
    oscuro: '--fondo:#121212;--tinta:#f2f2f2;--suave:#a8a8a8;--linea:#2a2a2a;--chip:#1f1f1f;--marca:#f2f2f2;--panel:#1b1b1b;--aviso:#ffb066;',
    css: `
.cab{padding:2.25rem max(var(--margen),calc((100% - var(--ancho)) / 2 + var(--margen))) .75rem}
.medallon .pre{display:none}
.medallon h1{font:700 clamp(1.9rem,7vw,2.4rem)/1.1 var(--sans);letter-spacing:-.02em}
.medallon .post{display:none}
.cinta{margin:.35rem 0 0;color:var(--suave)}
.barra{background:color-mix(in srgb,var(--fondo) 92%,transparent);backdrop-filter:blur(8px);border-bottom:1px solid var(--linea)}
nav.secciones a{font-weight:600;color:var(--suave)}
nav.secciones a .n{display:none}
nav.secciones a.activa{color:var(--tinta)}
nav.secciones a::after{background:var(--acento);height:2px}
.btn-filtro{background:var(--acento);color:var(--sobre);border:0;border-radius:999px;font-weight:650}
.cuenta{background:var(--sobre);color:var(--acento)}
.banda{margin:2rem 0 .25rem}
.banda .n{display:none}
.banda h2{font:700 1.35rem/1.2 var(--sans);letter-spacing:-.01em}
.banda h2::after{content:"";display:block;width:2rem;height:3px;margin-top:.45rem;background:var(--acento);border-radius:2px}
.plato h3{font:600 1.08rem/1.3 var(--sans)}
.pre{font-weight:650}
.alg ul{gap:.4rem}
.alg li{font-size:.875rem;padding:.2rem .75rem .2rem .2rem;border-radius:999px;background:var(--chip)}
.alg .ico{width:1.6rem;height:1.6rem;padding:.25rem}
.alg .et{display:none}
.sin-alg,.trz{font-size:.875rem;color:var(--suave)}
.sin-alg .et{font-weight:400}
.marca{border:1.5px solid currentColor;border-radius:4px;width:1.15rem;height:1.15rem;font-size:.7rem}
.filtros{background:color-mix(in srgb,var(--fondo) 96%,transparent);border-bottom:1px solid var(--linea)}
.chip{font-size:.9rem;font-weight:550;background:var(--chip);border-color:transparent}
.chip[aria-pressed="true"]{background:var(--acento);color:var(--sobre);border-color:var(--acento)}
.chip-ico::after{box-shadow:0 0 0 1.5px var(--acento)}
.mini-marco{width:6rem;height:6rem;border-radius:14px}
.hoja h2{font:700 1.45rem/1.2 var(--sans);letter-spacing:-.01em}
.hoja .pre{font-size:1.2rem;font-weight:700}
.menu-dia{background:color-mix(in srgb,var(--acento) 7%,var(--fondo));border-radius:18px;padding:.25rem var(--margen) .75rem}
.menu-dia .banda .n{display:inline-block;margin-bottom:.4rem;padding:.2rem .6rem;border-radius:999px;background:var(--acento);color:var(--sobre);font-size:.75rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase}
.menu-dia .plato{border-bottom-color:color-mix(in srgb,var(--acento) 15%,var(--linea))}
.menu-precio{color:var(--marca)}
`,
  },
};

export const NOMBRES_ESTILO = Object.keys(ESTILOS);
