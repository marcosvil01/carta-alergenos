import { test } from 'node:test';
import assert from 'node:assert/strict';
import { leerCarta } from '../src/carta.js';
import { paginaCarta, paginaImprimible, esc, colorValido, tintaSobre, enumerar } from '../src/html.js';

const carta = leerCarta('seccion;plato;descripcion;precio;alergenos;trazas\n' +
  'Entrantes;<img src=x onerror=alert(1)>;"Con ""comillas"" & cosas";9,5;leche;soja\n' +
  'Postres;Fruta;;4;ninguno;\n');

test('escapa todo lo que viene del CSV', () => {
  const html = paginaCarta(carta, { nombre: '<script>x</script>', subtitulo: '"><b>' });
  assert.ok(!html.includes('<img src=x'));
  assert.ok(!html.includes('<script>x'));
  assert.ok(html.includes('&lt;img src=x onerror=alert(1)&gt;'));
  assert.ok(html.includes('Con &quot;comillas&quot; &amp; cosas'));
  assert.ok(!paginaImprimible(carta, { nombre: 'a' }).includes('<img src=x'));
  assert.equal(esc(`<>&"'`), '&lt;&gt;&amp;&quot;&#39;');
});

test('color: solo hex, y texto legible encima', () => {
  assert.ok(colorValido('#9a3412') && colorValido('#fff'));
  for (const c of ['red', '#12345', 'url(x)', '#fff;}', undefined]) assert.ok(!colorValido(c), String(c));
  assert.throws(() => paginaCarta(carta, { nombre: 'a', color: 'red;}' }), /Color no válido/);
  assert.equal(tintaSobre('#ffffff'), '#111111');
  assert.equal(tintaSobre('#000000'), '#ffffff');
  assert.equal(tintaSobre('#9a3412'), '#ffffff');
  assert.equal(tintaSobre('#fde047'), '#111111');
});

test('carta: cada plato con sus datos para el filtro, precio en formato español', () => {
  const html = paginaCarta(carta, { nombre: 'Casa' });
  assert.match(html, /data-a="leche" data-t="soja"/);
  assert.match(html, /data-a="" data-t=""/);
  assert.match(html, /9,50 €/);
  assert.match(html, /Sin alérgenos declarados/);
  assert.match(html, /Puede contener trazas de soja/);
  assert.equal((html.match(/class="plato"/g) || []).length, 2);
});

test('tabla imprimible: 14 columnas y marcas correctas', () => {
  const html = paginaImprimible(carta, { nombre: 'Casa' });
  assert.equal((html.match(/<th scope="col"><span>[^<]*<\/span><svg class="ico"/g) || []).length, 14);
  const fila = html.split('\n').find((l) => l.includes('onerror'));
  const celdas = fila.match(/<td[^>]*>.*?<\/td>/g);
  assert.equal(celdas.length, 14);
  assert.match(celdas[6], /class="si".*aria-label="Contiene"/); // leche
  assert.match(celdas[5], /class="tr".*aria-label="Puede contener trazas">T</); // soja
  assert.equal(celdas.filter((c) => c === '<td></td>').length, 12);
});

test('enumerar en español', () => {
  assert.equal(enumerar(['a']), 'a');
  assert.equal(enumerar(['a', 'b']), 'a y b');
  assert.equal(enumerar(['a', 'b', 'c'], 'ni'), 'a, b ni c');
});

test('los tres estilos generan su carta y piden sus letras', async () => {
  const { NOMBRES_ESTILO } = await import('../src/estilos.js');
  const { fuentesDe } = await import('../src/html.js');
  const carta = leerCarta('Sección;Plato;Alérgenos\nPostres;Flan;huevos, leche\n');
  assert.deepEqual(NOMBRES_ESTILO, ['lata', 'pizarra', 'clasica']);
  for (const estilo of NOMBRES_ESTILO) {
    const h = paginaCarta(carta, { nombre: 'Bar <Pepe>', estilo });
    assert.match(h, new RegExp(`data-estilo="${estilo}"`));
    assert.match(h, /Bar &lt;Pepe&gt;/);
    assert.match(h, /<use href="#a-huevos"\/><\/svg><span>Huevos<\/span><\/li><li>.*<span>Leche<\/span>/);
    for (const f of fuentesDe(estilo)) assert.ok(h.includes(`fuentes/${f}`), `${estilo} enlaza ${f}`);
  }
  assert.deepEqual(fuentesDe('clasica'), []);
  assert.throws(() => paginaCarta(carta, { nombre: 'X', estilo: 'neon' }), /no existe/);
});

test('el color del local solo se usa como texto si se lee', () => {
  const carta = leerCarta('Sección;Plato;Alérgenos\nPostres;Flan;huevos\n');
  // Amarillo claro sobre papel no llega a 4,5:1: el nombre cae a la tinta azul.
  assert.match(paginaCarta(carta, { nombre: 'X', color: '#f5d742', estilo: 'lata' }), /--marca:#1f2d5c/);
  assert.match(paginaCarta(carta, { nombre: 'X', color: '#8a1c14', estilo: 'lata' }), /--marca:#8a1c14/);
});

test('menú del día, fotos y ficha del plato', () => {
  const menu = leerCarta('seccion;plato;alergenos;foto\nPrimeros;Lentejas;apio;fotos/lentejas.webp\nSegundos;Pollo;ninguno;\n');
  const html = paginaCarta(carta, { nombre: 'Casa', menuDia: { carta: menu, precio: 13.5, incluye: 'Pan & bebida' }, nota: 'Fotos <de prueba>' });
  assert.match(html, /id="menu-del-dia"/);
  assert.match(html, /13,50 €/);
  assert.match(html, /Pan &amp; bebida/);
  assert.match(html, /Fotos &lt;de prueba&gt;/);
  assert.match(html, /href="#menu-del-dia"/);
  assert.match(html, /data-foto="fotos\/lentejas.webp"/);
  assert.match(html, /<img class="mini" src="fotos\/lentejas.webp"/);
  assert.match(html, /<dialog id="ficha" class="hoja"/);
  assert.match(html, /id="filtros"/);
  assert.equal((html.match(/class="chip"/g) ?? []).length, 14);
  // la tabla imprimible también lleva los platos del menú
  assert.match(paginaImprimible(carta, { nombre: 'Casa', menuDia: { carta: menu } }), /Menú del día · Primeros/);
});
