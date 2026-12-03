// Los 14 alérgenos de declaración obligatoria: Reglamento (UE) 1169/2011, anexo II.
// Orden y nombres tal como los usa la normativa española (RD 126/2015).
export const ALERGENOS = [
  { id: 'gluten', nombre: 'Gluten', en: 'Gluten', detalle: 'Cereales que contienen gluten' },
  { id: 'crustaceos', nombre: 'Crustáceos', en: 'Crustaceans', detalle: 'Crustáceos y productos a base de crustáceos' },
  { id: 'huevos', nombre: 'Huevos', en: 'Eggs', detalle: 'Huevos y productos a base de huevo' },
  { id: 'pescado', nombre: 'Pescado', en: 'Fish', detalle: 'Pescado y productos a base de pescado' },
  { id: 'cacahuetes', nombre: 'Cacahuetes', en: 'Peanuts', detalle: 'Cacahuetes y productos a base de cacahuetes' },
  { id: 'soja', nombre: 'Soja', en: 'Soy', detalle: 'Soja y productos a base de soja' },
  { id: 'leche', nombre: 'Leche', en: 'Milk', detalle: 'Leche y sus derivados (incluida la lactosa)' },
  { id: 'frutos-cascara', nombre: 'Frutos de cáscara', en: 'Tree nuts', detalle: 'Almendras, avellanas, nueces, anacardos, pacanas, nueces de Brasil, pistachos, macadamias' },
  { id: 'apio', nombre: 'Apio', en: 'Celery', detalle: 'Apio y productos derivados' },
  { id: 'mostaza', nombre: 'Mostaza', en: 'Mustard', detalle: 'Mostaza y productos derivados' },
  { id: 'sesamo', nombre: 'Sésamo', en: 'Sesame', detalle: 'Granos de sésamo y productos a base de sésamo' },
  { id: 'sulfitos', nombre: 'Sulfitos', en: 'Sulphites', detalle: 'Dióxido de azufre y sulfitos (más de 10 mg/kg o 10 mg/l)' },
  { id: 'altramuces', nombre: 'Altramuces', en: 'Lupin', detalle: 'Altramuces y productos a base de altramuces' },
  { id: 'moluscos', nombre: 'Moluscos', en: 'Molluscs', detalle: 'Moluscos y productos a base de moluscos' },
];

/** Minúsculas, sin tildes ni espacios extra. */
export const clave = (s) =>
  String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();

// Formas aceptadas al escribir la carta (además del id y el nombre).
const ALIAS = {
  gluten: ['trigo', 'cereales', 'cereales con gluten'],
  crustaceos: ['crustaceo', 'marisco crustaceo'],
  huevos: ['huevo'],
  pescado: ['pescados'],
  cacahuetes: ['cacahuete', 'mani'],
  soja: [],
  leche: ['lacteos', 'lactosa', 'lacteo'],
  'frutos-cascara': ['frutos de cascara', 'frutos secos', 'fruto de cascara', 'frutos cascara'],
  apio: [],
  mostaza: [],
  sesamo: [],
  sulfitos: ['sulfito', 'dioxido de azufre'],
  altramuces: ['altramuz'],
  moluscos: ['molusco'],
};

const INDICE = new Map();
for (const a of ALERGENOS) {
  for (const k of [a.id, a.nombre, a.en, ...ALIAS[a.id]]) INDICE.set(clave(k), a.id);
}

/** Id del alérgeno a partir de cómo lo escriba el restaurante, o null si no es uno de los 14. */
export const idAlergeno = (texto) => INDICE.get(clave(texto)) ?? null;

/** Palabras que significan «sin alérgenos» declarado a propósito. */
export const NINGUNO = new Set(['ninguno', 'ninguna', 'sin alergenos', 'no contiene', '-', 'none']);
