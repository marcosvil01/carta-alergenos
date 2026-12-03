// Lector de CSV (RFC 4180): comillas, comillas dobles escapadas y saltos de línea dentro de celdas.
// Detecta ';' (Excel en español) o ','. Devuelve filas con su número de línea real.

export function detectarSeparador(texto) {
  const primera = texto.split(/\r?\n/, 1)[0] ?? '';
  const cuenta = (c) => primera.split(c).length - 1;
  return cuenta(';') > cuenta(',') ? ';' : ',';
}

export function leerCSV(texto, sep = detectarSeparador(texto)) {
  const filas = [];
  let fila = [], celda = '', comillas = false, linea = 1, lineaFila = 1;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (comillas) {
      if (c === '"') {
        if (texto[i + 1] === '"') { celda += '"'; i++; } else comillas = false;
      } else {
        if (c === '\n') linea++;
        celda += c;
      }
    } else if (c === '"' && celda === '') comillas = true;
    else if (c === sep) { fila.push(celda); celda = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && texto[i + 1] === '\n') i++;
      fila.push(celda);
      filas.push({ linea: lineaFila, celdas: fila });
      fila = []; celda = ''; linea++; lineaFila = linea;
    } else celda += c;
  }
  if (comillas) throw new Error(`CSV: comillas sin cerrar (empiezan en la línea ${lineaFila})`);
  if (celda !== '' || fila.length) { fila.push(celda); filas.push({ linea: lineaFila, celdas: fila }); }
  return filas.filter((f) => f.celdas.some((x) => x.trim() !== ''));
}
