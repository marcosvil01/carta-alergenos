# carta-alergenos

De un Excel a la carta de tu restaurante con los **14 alérgenos obligatorios**: una web para el móvil con filtro «¿qué no puedes comer?», la **tabla de alérgenos para imprimir** que piden en las inspecciones y el **QR** para las mesas.

Sin servidor, sin base de datos y sin conexión: genera archivos HTML que puedes subir a cualquier hosting o abrir en el propio ordenador.

**Demostración en vivo:** https://marcosvil01.github.io/carta-alergenos/

<p>
<img src="docs/capturas/movil-lata.png" width="240" alt="Carta en el móvil, estilo lata de conservas">
<img src="docs/capturas/movil-ficha.png" width="240" alt="Ficha de un plato con su foto, precio y alérgenos">
<img src="docs/capturas/movil-filtro.png" width="240" alt="Filtro de alérgenos: sin gluten ni leche oculta 7 platos">
</p>

- **Fotos de los platos** y **ficha** de cada uno: se abre al tocarlo, se cierra deslizando hacia abajo y se pasa al siguiente deslizando de lado.
- **Menú del día** destacado arriba, con su precio y lo que incluye.
- **Filtro de alérgenos** bajo la barra, sin tapar la carta: oculta lo que no puedes comer y avisa de las trazas.

## Uso

1. Haz la carta en Excel o Google Sheets con estas columnas y guárdala como **CSV UTF-8**:

| Sección | Plato | Descripción | Precio | Alérgenos | Trazas |
|---|---|---|---|---|---|
| Para picar | Croquetas de jamón | Seis unidades | 9,50 | gluten, leche, huevos | |
| Para picar | Pimientos de Padrón | | 7 | ninguno | |
| Postres | Tarta de queso | Al horno | 6,50 | leche, huevos, gluten | frutos de cáscara |

Solo son obligatorias **Plato** y **Alérgenos**. Puedes añadir una columna **Foto** con el nombre del archivo de imagen (jpg, png, webp o avif) que esté junto al CSV, por ejemplo `fotos/croquetas.jpg`, o una dirección `https://`. Las fotos se copian a la carpeta de salida; si falta alguna, no se genera nada y te dice en qué línea. Tienes un ejemplo completo en [`ejemplo/carta.csv`](ejemplo/carta.csv).

2. Genera la carta:

```bash
npx carta-alergenos carta.csv --nombre "Casa Pepe" --estilo lata --color "#b8322a" --url https://casapepe.example/carta
```

Sale una carpeta `carta/` con:

- `index.html`: la carta para el móvil, con filtro por alérgenos y modo oscuro.
- `alergenos.html`: la tabla de platos × 14 alérgenos, lista para imprimir en A4 apaisado.
- `qr.svg`: el código QR que lleva a la carta (solo si pasas `--url`).
- `fotos/` y `fuentes/`: las imágenes de los platos y las letras del estilo.

### Menú del día

Haz otro CSV con las mismas columnas (las secciones serán Primeros, Segundos, Postres…) y pásalo con `--menu-dia`. Para cambiarlo cada día, edita ese CSV y vuelve a generar:

```bash
npx carta-alergenos carta.csv --nombre "Casa Pepe" --menu-dia menu.csv --precio-menu 13,50 --menu-incluye "Pan, bebida y postre o café"
```

Los platos del menú también salen en la tabla para imprimir.

## Tres estilos

<p>
<img src="docs/capturas/movil-lata.png" width="220" alt="Estilo lata de conservas">
<img src="docs/capturas/movil-pizarra.png" width="220" alt="Estilo pizarra de bar">
<img src="docs/capturas/movil-clasica.png" width="220" alt="Estilo clásico">
</p>

- **lata**: etiqueta de lata de conservas antigua, tintas planas, medallón y cinta.
- **pizarra**: escrita a tiza; las descripciones van en letra de imprenta para leerse bien.
- **clasica**: blanca y limpia, con el color del local.

Las letras (Alfa Slab One, Barlow Condensed, Kalam; licencia SIL OFL) van dentro del paquete y se copian junto a la carta en `fuentes/`: no se carga nada de Google ni de otros servidores. Las animaciones respetan «reducir movimiento» del sistema. En pantallas anchas la carta va a dos columnas:

<img src="docs/capturas/ordenador-clasica.png" alt="Carta en el ordenador, estilo clásico, a dos columnas">

Y la tabla para imprimir:

<img src="docs/capturas/tabla-imprimir.png" alt="Tabla de platos por los 14 alérgenos, para imprimir">

## Seguridad alimentaria: por qué es estricto

Una carta de alérgenos con un fallo es peor que no tenerla. Por eso **no se genera nada** si:

- algún plato tiene la columna de alérgenos vacía (si no tiene ninguno, escribe `ninguno`);
- aparece algo que no es uno de los 14 alérgenos (`marisco` no vale: escribe `crustáceos` y/o `moluscos`);
- el archivo no está en UTF-8 (las tildes saldrían mal).

Se admiten formas habituales (`lácteos`, `lactosa`, `frutos secos`, `huevo`…), con o sin tildes y mayúsculas.

Los 14 alérgenos son los del anexo II del [Reglamento (UE) 1169/2011](https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32011R1169): gluten, crustáceos, huevos, pescado, cacahuetes, soja, leche, frutos de cáscara, apio, mostaza, sésamo, sulfitos, altramuces y moluscos.

**La información de cada plato es responsabilidad del establecimiento.** Esta herramienta la presenta y comprueba que esté completa; no puede saber qué lleva cada receta.

## Opciones

| Opción | Qué hace |
|---|---|
| `--nombre` | Nombre del local (obligatorio) |
| `--subtitulo` | Línea bajo el nombre |
| `--estilo` | `lata` (etiqueta de conserva, por defecto), `pizarra` (tiza de bar) o `clasica` (blanca y limpia) |
| `--color` | Color del local en hex; el texto encima se pone blanco o negro según el contraste |
| `--url` | Dónde estará publicada la carta; genera `qr.svg` |
| `--salida` | Carpeta de salida (por defecto `carta`) |
| `--fecha` | Fecha de la última revisión (por defecto, hoy) |
| `--menu-dia` | CSV del menú del día |
| `--precio-menu` | Precio del menú del día, por ejemplo `13,50` |
| `--menu-incluye` | Qué incluye el menú |
| `--nota` | Línea extra al pie de la carta (por ejemplo, créditos de las fotos) |

## Formato común (JSON) para conectar otras herramientas

Además de `index.html`, cada carta genera `carta.json` en el formato común **`carta-alergenos/1`**: platos, precios, fotos, los 14 alérgenos por su id y el menú del día. Un panel de edición, un sistema de pedidos o una pantalla de cocina pueden leerlo o escribirlo sin depender de este programa, y la carta también se genera desde ese JSON:

```bash
npx carta-alergenos carta.json --salida carta
```

```json
{
  "formato": "carta-alergenos/1",
  "local": { "nombre": "Casa Pepe" },
  "secciones": [
    { "nombre": "Para picar", "platos": [
      { "nombre": "Croquetas", "precio": 9.5, "alergenos": ["gluten", "leche", "huevos"], "foto": "fotos/croquetas.webp" },
      { "nombre": "Pimientos de Padrón", "precio": 7, "alergenos": [] }
    ] }
  ],
  "menuDia": { "precio": 13.5, "incluye": "Pan, bebida y postre", "secciones": [] }
}
```

- Esquema: [`formato/carta-1.schema.json`](formato/carta-1.schema.json) (JSON Schema 2020-12), también publicado en https://marcosvil01.github.io/carta-alergenos/formato/carta-1.schema.json.
- Igual de estricto que el CSV: `alergenos` es obligatorio en cada plato (`[]` si no tiene ninguno) y solo valen los 14 ids oficiales.
- Versiones: dentro de la 1 solo se añaden campos opcionales y los desconocidos se ignoran; un cambio que rompa sube a `carta-alergenos/2`.

## Desde código

```js
import { leerCarta, leerCartaJSON, cartaAJSON, paginaCarta, paginaImprimible } from 'carta-alergenos';
const carta = leerCarta(textoCSV); // lanza ErrorCarta con la lista de errores
```

## English

Turns a spreadsheet (CSV) into a restaurant menu showing the 14 EU allergens: a mobile web page with an allergen filter, a printable allergen matrix for inspections and a QR code. Strict on purpose: it refuses to build if any dish lacks allergen information.

## Licencia

MIT

Las fotos de la demostración (`docs/demo/fotos`) son de Wikimedia Commons con sus propias licencias: ver [`docs/demo/CREDITOS.md`](docs/demo/CREDITOS.md). No van en el paquete de npm.
