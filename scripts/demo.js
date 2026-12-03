// Genera la web de demostración (GitHub Pages): los tres estilos con la carta de ejemplo y una portada.
// Uso: node scripts/demo.js [carpeta] [url base]
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ESTILOS, NOMBRES_ESTILO } from '../src/estilos.js';

const dir = resolve(process.argv[2] ?? 'sitio');
const base = (process.argv[3] ?? 'https://marcosvil01.github.io/carta-alergenos/').replace(/\/?$/, '/');
const BIN = fileURLToPath(new URL('../bin/carta-alergenos.js', import.meta.url));
const CSV = fileURLToPath(new URL('../ejemplo/carta.csv', import.meta.url));

const COLOR = { lata: '#b8322a', pizarra: '#ecc94b', clasica: '#1f6f5c' };
const DESC = {
  lata: 'Etiqueta de conserva antigua: tintas planas, medallón y cinta. Para tabernas y casas con historia.',
  pizarra: 'Escrita a tiza, como la del bar. Las descripciones van en letra de imprenta para leerse bien.',
  clasica: 'Blanca y limpia, con el color del local. Para restaurantes y cafeterías que no quieren ruido.',
};

rmSync(dir, { recursive: true, force: true });
for (const e of NOMBRES_ESTILO) {
  const r = spawnSync(process.execPath, [BIN, CSV, '--nombre', 'Casa Ejemplo', '--subtitulo', 'Cocina de mercado',
    '--estilo', e, '--color', COLOR[e], '--url', base + e + '/', '--salida', join(dir, e)], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(r.stderr);
}

const tarjeta = (e) => `<article class="estilo">
  <div class="marco"><iframe src="${e}/" title="Carta de ejemplo, estilo ${ESTILOS[e].nombre}" loading="lazy"></iframe></div>
  <h2>${ESTILOS[e].nombre}</h2>
  <p>${DESC[e]}</p>
  <p class="enlaces"><a href="${e}/">Abrir la carta</a> · <a href="${e}/alergenos.html">Tabla para imprimir</a> · <a href="${e}/qr.svg">Código QR</a></p>
  <p class="cmd"><code>--estilo ${e}</code></p>
</article>`;

mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, '.nojekyll'), '');
writeFileSync(join(dir, 'index.html'), `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>carta-alergenos · demostración</title>
<meta name="description" content="Carta con los 14 alérgenos para restaurantes, generada desde un Excel. Tres estilos.">
<link rel="icon" href="data:,">
<style>
*{box-sizing:border-box}
body{margin:0;background:#ecebe6;color:#1a1a1a;font:17px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
header,main,footer{max-width:84rem;margin:0 auto;padding:0 1.5rem}
header{padding-top:3rem;padding-bottom:1rem}
h1{font-size:clamp(1.8rem,4vw,2.6rem);line-height:1.1;margin:0 0 .6rem;letter-spacing:-.02em}
header p{max-width:42rem;margin:0;color:#4a4a4a}
main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,22rem),1fr));gap:2.5rem 2rem;padding-top:2rem;padding-bottom:3rem}
.marco{aspect-ratio:390/760;max-height:80vh;width:100%;border-radius:28px;padding:10px;background:#1a1a1a;box-shadow:0 20px 40px -20px rgb(0 0 0/.45)}
iframe{display:block;width:100%;height:100%;border:0;border-radius:19px;background:#fff}
h2{font-size:1.3rem;margin:1.25rem 0 .3rem}
.estilo p{margin:.3rem 0;color:#4a4a4a}
.enlaces a{color:#1a1a1a;text-underline-offset:3px}
code{font:.9rem ui-monospace,Consolas,monospace;background:#dddcd5;padding:.15rem .45rem;border-radius:4px}
footer{padding-bottom:3rem;color:#5a5a5a;font-size:.95rem}
footer code{overflow-wrap:anywhere}
</style>
</head>
<body>
<header>
  <h1>Carta con alérgenos, desde un Excel</h1>
  <p>El restaurante rellena una hoja con sus platos y sus alérgenos. <code>carta-alergenos</code> genera la carta para el móvil, la tabla para imprimir y el QR. El cliente marca lo que no puede comer y la carta oculta esos platos y le avisa de las trazas. Estas son las tres apariencias, con la misma carta de ejemplo: puedes usarlas aquí mismo.</p>
</header>
<main>
${NOMBRES_ESTILO.map(tarjeta).join('\n')}
</main>
<footer>
  <p>Platos de ejemplo, inventados. Código abierto con licencia MIT: <a href="https://github.com/marcosvil01/carta-alergenos">github.com/marcosvil01/carta-alergenos</a>. Uso: <code>npx carta-alergenos carta.csv --nombre "Tu bar" --estilo lata</code></p>
</footer>
</body>
</html>
`);
console.log('Demo en ' + dir);
