---
name: title-style-visual
description: Crea, integra o revisa stickers, parejas tipográficas, paletas y composiciones de títulos para video de Title-style según las referencias del proyecto.
---

# Title-style visual

Trabaja desde el repositorio Title-style. Inspecciona las imágenes del encargo y las referencias locales `../Refrencias/` y `../Refrencias/stiker/` cuando estén disponibles. En otros clones, consulta el catálogo en `dist/assets/stickers/`.

- **Stickers.** Usa `title_style_stickers` cuando el encargo pida delegación. Prioriza siluetas claras, lazos satinados, corazones perlados, estrellas rosadas y detalles dorados cálidos. Conserva el volumen de los recortes y adornos. Evita el aspecto de emoji de sistema, los halos blancos y los fondos rectangulares. Prueba cada elemento en miniatura sobre fondo claro y oscuro. Mantén intactas las referencias y documenta la procedencia de cada recurso nuevo.
- **Composición.** Usa `title_style_tipografia` para una revisión independiente cuando se pida delegación. Para composiciones escalonadas, prueba una sans redondeada y gruesa con rosa y crema, como en `64826291` y `89ddbdee`. Para variantes editoriales, combina una serif firme con cursiva breve, como en `ceb0b747`. Fraunces con Dancing Script o Satisfy son puntos de partida. Un subrayado fino puede dar énfasis sin tapar el fotograma.
- **Integración.** Registra un PNG transparente en `dist/stickers.js` con `id`, `name` en español y `file`. El archivo vive en `dist/assets/stickers/`. `whiteFloor` solo se usa con JPEG de fondo blanco. Conserva los IDs existentes para no invalidar selecciones guardadas. Las parejas, el color y el render viven en `dist/studio.js`.
- **Verificación.** Agrega y quita stickers desde la galería, y compara el PNG con la vista previa. Mira las parejas en miniatura y a tamaño real sobre fondos claro y oscuro y, si hay uno disponible, en un fotograma de video. Revisa tildes, descendentes, recortes, contraste y que los stickers no cubran el texto. Conserva el único campo de Precios, la inclinación en cero por defecto y el fondo transparente.
