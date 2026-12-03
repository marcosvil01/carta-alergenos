// Tabla A4 de platos × 14 alérgenos para la inspección.
import { ALERGENOS } from './alergenos.js';
import { esc } from './util.js';
import { simbolos, icono, COLOR } from './iconos.js';

export function paginaImprimible(carta, { nombre, actualizado, menuDia } = {}) {
  // El menú del día también se sirve: sus platos van en la tabla, delante de la carta.
  const secciones = [...(menuDia?.carta.secciones.map((s) => ({ ...s, nombre: `Menú del día · ${s.nombre}` })) ?? []), ...carta.secciones];
  const cab = ALERGENOS.map((a) => `<th scope="col"><span>${esc(a.nombre)}</span>${icono(a.id)}</th>`).join('');
  const filas = secciones.map((s) => `
<tr class="sec"><th colspan="${ALERGENOS.length + 1}" scope="rowgroup">${esc(s.nombre)}</th></tr>
${s.platos.map((p) => `<tr><th scope="row">${esc(p.nombre)}</th>${ALERGENOS.map((a) =>
    p.alergenos.includes(a.id) ? `<td class="si" style="--c:${COLOR[a.id]}"><span class="pt" role="img" aria-label="Contiene"></span></td>`
      : p.trazas.includes(a.id) ? `<td class="tr" style="--c:${COLOR[a.id]}"><span class="pt" role="img" aria-label="Puede contener trazas">T</span></td>` : '<td></td>').join('')}</tr>`).join('\n')}`).join('');
  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<link rel="icon" href="data:,">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Alérgenos · ${esc(nombre)}</title>
<style>
@page{size:A4 landscape;margin:9mm}
*{box-sizing:border-box}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;padding:2rem 1.5rem;font:12px/1.35 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#16181d;background:#fff}
header{display:flex;justify-content:space-between;align-items:flex-end;gap:1.5rem;flex-wrap:wrap;padding-bottom:.9rem;margin-bottom:1rem;border-bottom:3px solid #16181d}
.pre{margin:0 0 .2rem;font-size:11px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:#5b6070}
h1{font:700 26px/1.1 Georgia,"Times New Roman",serif;margin:0}
header .meta{margin:0;color:#5b6070;text-align:right}
.der{display:flex;gap:1.25rem;align-items:center}
.tabla{overflow-x:auto}
table{border-collapse:separate;border-spacing:0;width:100%;min-width:900px}
th,td{border-bottom:1px solid #e3e4e8;padding:5px 4px}
thead th{vertical-align:bottom;font-weight:600;width:5.4%;padding:0 2px 8px;border-bottom:2px solid #16181d;text-align:center}
thead th span{display:block;margin:0 auto .5rem;writing-mode:vertical-rl;transform:rotate(180deg);white-space:nowrap;font-size:11.5px;color:#2a2d36}
thead th:first-child{width:auto;text-align:left;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#5b6070}
.ico{display:block;margin:0 auto;width:26px;height:26px;padding:4px;border-radius:50%;background:var(--c);color:var(--ci)}
tbody th{text-align:left;font-weight:500;font-size:13px;padding-left:8px}
tbody tr:not(.sec):nth-child(even){background:#f7f7f9}
td{text-align:center;border-left:1px solid #eef0f3}
.pt{display:inline-grid;place-items:center;width:16px;height:16px;border-radius:50%;background:var(--c);vertical-align:middle}
td.tr .pt{background:#fff;border:2px solid var(--c);color:#16181d;font:800 10px/1 system-ui,sans-serif}
tr.sec th{padding:14px 8px 6px;border-bottom:1.5px solid #16181d;font-weight:700;font-size:11px;text-transform:uppercase;letter-spacing:.14em;background:#fff}
tr{break-inside:avoid}
thead{display:table-header-group}
.ley{margin-top:1rem;color:#2a2d36;display:flex;gap:1.75rem;flex-wrap:wrap;align-items:center}
.ley .pt{--c:#16181d;margin-right:.35rem}
.ley .tr .pt{background:#fff;border:2px solid #16181d;font:800 10px/1 system-ui,sans-serif}
.firma{margin-top:2.25rem;display:flex;gap:3rem;flex-wrap:wrap}
.firma span{border-top:1px solid #16181d;padding-top:4px;min-width:15rem;color:#5b6070}
.imprimir{font:600 13px/1 system-ui,sans-serif;padding:.7rem 1.2rem;border-radius:999px;border:0;background:#16181d;color:#fff;cursor:pointer}
@media screen{body{max-width:1240px;margin:0 auto}}
@media print{.imprimir{display:none}body{padding:0}}
</style>
</head>
<body>
${simbolos()}
<header>
  <div><p class="pre">Información de alérgenos</p><h1>${esc(nombre)}</h1></div>
  <div class="der"><p class="meta">Reglamento (UE) 1169/2011 · RD 126/2015${actualizado ? `<br>Actualizada el ${esc(actualizado)}` : ''}</p>
  <button class="imprimir" type="button" onclick="print()">Imprimir</button></div>
</header>
<div class="tabla"><table>
<thead><tr><th scope="col">Plato</th>${cab}</tr></thead>
<tbody>${filas}
</tbody>
</table></div>
<div class="ley"><span><span class="pt"></span>Contiene</span><span class="tr"><span class="pt">T</span>Puede contener trazas</span><span>Celda vacía: no lo contiene según la información del establecimiento</span></div>
<div class="firma"><span>Responsable</span><span>Fecha de revisión</span></div>
</body>
</html>
`;
}
