// Tabla A4 de platos × 14 alérgenos para la inspección.
import { ALERGENOS } from './alergenos.js';
import { esc } from './util.js';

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
