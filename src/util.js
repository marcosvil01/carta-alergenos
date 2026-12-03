// Utilidades compartidas.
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

/** Relación de contraste WCAG entre dos colores hex. */
export function contraste(a, b) {
  const L = (hex) => {
    const h = hex.length === 4 ? hex.replace(/^#(.)(.)(.)$/, '#$1$1$2$2$3$3') : hex;
    const lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
    const [r, g, bl] = [1, 3, 5].map((k) => lin(parseInt(h.slice(k, k + 2), 16)));
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [x, y] = [L(a), L(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}

/** «a, b y c» */
export const enumerar = (xs, c = 'y') => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} ${c} ${xs.at(-1)}`);
