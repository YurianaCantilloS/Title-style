# Title-style

Generador de títulos y precios para video. Combina tipografías, paletas y detalles gráficos y descarga la composición seleccionada en PNG transparente.

- **Títulos:** escribe un título y, si quieres, un texto de apoyo. Puedes inclinar ambos a la vez o ajustar sus inclinaciones por separado.
- **Precios:** escribe el importe en un solo campo.
- **Más combinaciones:** recorre las variantes y elige una para editarla o exportarla.

## Vista previa

![Title-style — Editor de títulos para video con datos de ejemplo](vista-previa.svg)

Vista ilustrada del software basada en su interfaz, con datos de ejemplo.

[Ver proyecto en línea](https://title-style.vercel.app)

## Abrir en local

Desde la raíz del repositorio, ejecuta `python3 -m http.server 8765 --directory dist` y abre <http://localhost:8765>. El sitio es estático y no requiere instalar dependencias. Los textos y la exportación se procesan en el navegador.

Las licencias de las tipografías están en `dist/assets/`. La galería incluye las referencias del proyecto y tres stickers originales generados con ImageGen e inspirados en sus acabados rosa y dorado.

## Agentes de Codex

Abre el repositorio en Codex y usa `$title-style-visual`. Pide `title_style_stickers` para crear stickers y `title_style_tipografia` para revisar las parejas de fuentes y sus colores. Ambos están definidos en `.codex/agents/`.
