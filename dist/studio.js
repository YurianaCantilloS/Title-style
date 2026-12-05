"use strict";

const palettes = [
  { name: "Rosa y limón", pink: "#ff72c7", yellow: "#fff0a8", ink: "#42213e", cream: "#fffdf0" },
  { name: "Frambuesa y vainilla", pink: "#ffaccd", yellow: "#ffe59c", ink: "#681a43", cream: "#fff9e7" },
  { name: "Lila y pistacho", pink: "#e0b8f3", yellow: "#edfa9f", ink: "#492d58", cream: "#faf4ff" },
  { name: "Coral y crema", pink: "#ff9b91", yellow: "#fff0af", ink: "#602a34", cream: "#fff7ea" },
  { name: "Rosa nube", pink: "#f8b1d1", yellow: "#ffedb9", ink: "#542943", cream: "#fffaf4" },
  { name: "Cereza y rosa", pink: "#ffa4c1", yellow: "#ffc8d9", ink: "#721c3a", cream: "#fff6f9" },
  { name: "Menta y durazno", pink: "#9de6d1", yellow: "#ffd6ae", ink: "#234d44", cream: "#fff9e9" },
  { name: "Lavanda y cielo", pink: "#d5b9f6", yellow: "#b7e5ff", ink: "#392765", cream: "#fcf5ff" },
  { name: "Mandarina y vainilla", pink: "#ffb089", yellow: "#fff1a9", ink: "#5f2c20", cream: "#fffbec" },
  { name: "Mora y algodón", pink: "#edb1e8", yellow: "#c9d3ff", ink: "#49224a", cream: "#fff5fd" },
];

const layouts = {
  title: [
    ["offsetLayers", "Capas escalonadas"], ["pop", "Pop manuscrito"], ["scriptMix", "Manuscrito con contraste"], ["editorial", "Revista rosa"],
    ["bigSmall", "Palabras en capas"], ["markerNote", "Nota de libreta"], ["romance", "Firma romántica"], ["doubleEditorial", "Revista y pincel"],
    ["softMarker", "Pincel pastel"], ["roseStack", "Titular y firma"], ["layer", "Capas de color"], ["sticker", "Etiqueta pop"],
    ["stack", "Doble impacto"], ["outline", "Blanco con borde"], ["ribbon", "Cinta de color"], ["clean", "Gruesa y sencilla"],
    ["pinkScript", "Manuscrito rosa"], ["creamPop", "Pop de vainilla"], ["whiteLayers", "Capas crema y rosa"], ["softEditorial", "Revista de vainilla"],
  ],
  price: [
    ["banner", "Franja rosa"], ["priceSticker", "Calcomanía pop"], ["priceOutline", "Blanco con borde"], ["priceRibbon", "Etiqueta doble"],
    ["pricePop", "Impacto amarillo"], ["pricePastel", "Rosa con borde"], ["priceCard", "Tarjeta rosa"], ["priceClassic", "Escaparate"],
    ["priceCream", "Crema y rosa"], ["priceYellow", "Franja amarilla"], ["priceClean", "Precio limpio"], ["priceEditorial", "Precio de revista"],
  ],
};
const batchSize = 4;
const defaultTitle = { primary: "Looks", secondary: "que sí repetiría", caption: "" };
const defaultPrice = "$150,000";

const field = Object.fromEntries(
  ["primary-input", "secondary-input", "secondary-field", "caption-input", "caption-field", "primary-label", "editor-form",
   "palette-options", "theme", "preview-canvas", "stage", "variant-name", "dimensions", "download", "variation-list", "more",
   "status", "generate", "tilt", "tilt-label", "support-tilt", "support-tilt-value", "support-tilt-field",
   "link-tilt", "link-tilt-field", "curve", "tilt-value", "curve-value", "straighten"].map(id => [id, document.getElementById(id)])
);
const storageKey = "recorta-studio:preferences";
let saved = {};
try { saved = JSON.parse(localStorage.getItem(storageKey) || "{}") || {}; } catch {}
const previouslySavedPrice = saved.price?.primary;
const previouslySavedAmount = saved.price?.price;
const migratedPrice = typeof previouslySavedAmount === "string"
  ? (/\d/.test(previouslySavedAmount) ? previouslySavedAmount
    : typeof previouslySavedPrice === "string" && /\d/.test(previouslySavedPrice) ? previouslySavedPrice : "")
  : typeof previouslySavedPrice === "string" ? previouslySavedPrice : defaultPrice;
const state = {
  mode: saved.mode === "price" ? "price" : "title",
  drafts: { title: { ...defaultTitle, ...saved.title }, price: { primary: migratedPrice } },
  palette: Number.isInteger(saved.palette) && palettes[saved.palette] ? saved.palette : 0,
  batch: 0, selected: 0, variants: [], input: null, ready: false,
};
if ([...field.theme.options].some(option => option.value === saved.theme)) field.theme.value = saved.theme;

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({
      ...state.drafts, mode: state.mode, palette: state.palette, theme: field.theme.value,
    }));
  } catch {}
}

const themes = [
  ["fashion", /outfit|looks?|ropa|moda|vestid|blusa|falda|zapato|jeans|armario|estilo|bolso/iu],
  ["beauty", /maquill|belleza|skincare|gloss|uñas|perfume|labial|piel|pestañ|cabello/iu],
  ["video", /video|v[ií]deo|edici[oó]n|editar|capcut|reel|c[aá]mara|vlog|grabaci[oó]n/iu],
  ["food", /receta|comida|cena|almuerzo|desayuno|caf[eé]|cafeter|postre|pastel|pizza|hamburg|cocina/iu],
  ["sale", /oferta|promo|descuento|ahorr|precio|rebaja|[$€]/iu],
];
function matchedTheme(input) {
  if (input.theme !== "auto") return input.theme;
  if (input.mode === "price") return "sale";
  const text = [input.primary, input.secondary, input.caption].join(" ");
  return themes.find(([, pattern]) => pattern.test(text))?.[0] || "sparkle";
}

function readDraft() {
  const primary = field["primary-input"].value;
  return state.mode === "price" ? { primary } : {
    primary, secondary: field["secondary-input"].value, caption: field["caption-input"].value,
  };
}

function syncMode() {
  const isPrice = state.mode === "price";
  document.querySelectorAll(".mode-button").forEach(button => {
    button.setAttribute("aria-pressed", String(button.dataset.mode === state.mode));
  });
  field["primary-label"].textContent = isPrice ? "Precio" : "Título";
  field["tilt-label"].textContent = isPrice ? "Inclinar precio" : "Inclinar título";
  field["support-tilt-field"].hidden = isPrice;
  field["link-tilt-field"].hidden = isPrice;
  field.tilt.closest(".shape-controls").classList.toggle("is-price", isPrice);
  if (!isPrice && field["link-tilt"].checked) field["support-tilt"].value = field.tilt.value;
  readAdjustments();
  field["secondary-field"].hidden = isPrice;
  field["secondary-input"].disabled = isPrice;
  field["caption-field"].hidden = isPrice;
  field["caption-input"].disabled = isPrice;
  field["primary-input"].maxLength = isPrice ? 28 : 70;
  field["primary-input"].placeholder = isPrice ? "Ej. $46,000" : "Ej. Looks";
  field["secondary-input"].placeholder = "Ej. que sí repetiría";
  const draft = state.drafts[state.mode];
  field["primary-input"].value = draft.primary;
  field["secondary-input"].value = draft.secondary ?? "";
  field["caption-input"].value = draft.caption ?? "";
  if (!isPrice && draft.caption) field["caption-field"].open = true;
}

function fitText(ctx, value, width, maxSize, face, weight, maxLines, maxHeight) {
  const words = value.split(/\s+/);
  const result = (size, allowWrap) => {
    ctx.font = `${weight} ${size}px ${face}`;
    const lines = [];
    let row = "";
    for (const word of words) {
      const next = row ? row + " " + word : word;
      if (allowWrap && row && ctx.measureText(next).width > width) {
        lines.push(row);
        row = word;
      } else {
        row = next;
      }
    }
    lines.push(row);
    const measured = lines.map(line => ctx.measureText(line).width);
    return { lines, width: Math.max(...measured), size, font: ctx.font };
  };
  if (maxLines > 1) {
    const single = result(maxSize, false);
    if (single.width <= width) return single;
  }
  for (let size = maxSize; size > 9; size -= 2) {
    const layout = result(size, maxLines > 1);
    if (layout.lines.length > maxLines || layout.width > width) continue;
    if (layout.lines.length === 1) return layout;
    const bounds = layout.lines.map(line => ctx.measureText(line));
    const ascent = Math.max(...bounds.map(metric => metric.actualBoundingBoxAscent));
    const descent = Math.max(...bounds.map(metric => metric.actualBoundingBoxDescent));
    const height = ascent + descent + (bounds.length - 1) * size;
    if (height <= maxHeight) return layout;
  }
  return result(9, false);
}

function curvedText(ctx, paint, width, height, bend) {
  const transform = ctx.getTransform();
  const scale = Math.max(1, Math.hypot(transform.a, transform.b));
  const halfWidth = Math.ceil((width / 2 + 2) * scale);
  const halfHeight = Math.ceil((height / 2 + Math.abs(bend) + 2) * scale);
  const layer = document.createElement("canvas");
  layer.width = halfWidth * 2;
  layer.height = halfHeight * 2;
  const layerContext = layer.getContext("2d");
  layerContext.setTransform(scale, 0, 0, scale, halfWidth, halfHeight);
  paint(layerContext);

  const warped = document.createElement("canvas");
  warped.width = layer.width;
  warped.height = layer.height;
  const output = warped.getContext("2d");
  output.imageSmoothingEnabled = false;
  const step = Math.max(1, Math.round(scale));
  for (let x = 0; x < layer.width; x += step) {
    const slice = Math.min(step, layer.width - x);
    const horizontal = (x + slice / 2 - halfWidth) / halfWidth;
    const shift = Math.round(-bend * scale * (1 - horizontal ** 2));
    output.drawImage(layer, x, 0, slice, layer.height, x, shift, slice, layer.height);
  }
  ctx.drawImage(warped, -halfWidth / scale, -halfHeight / scale, layer.width / scale, layer.height / scale);
}

function lettering(ctx, text, {
  x = 500, y = 0, width = 720, size = 160, face = "Ronda, sans-serif", weight = 400,
  color, edge, stroke = 0, shadow, angle = 0, curve = 0, lines = 1, maxHeight = 178, label, padding = 20, radius = 16,
}) {
  if (!text) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle * Math.PI / 180);
  const layout = fitText(ctx, text, width, size, face, weight, lines, maxHeight);
  ctx.font = layout.font;
  const gap = layout.size * (face.startsWith("Caveat") ? 1.03 : 0.94);
  const metrics = layout.lines.map(line => ctx.measureText(line));
  const ascent = Math.max(...metrics.map(metric => metric.actualBoundingBoxAscent));
  const descent = Math.max(...metrics.map(metric => metric.actualBoundingBoxDescent));
  const height = ascent + descent + gap * (layout.lines.length - 1);
  const top = -height / 2;
  const baseline = top + ascent;
  const outline = stroke * Math.max(.3, layout.size / size);
  const shadowOffset = Math.max(.35, layout.size / size);
  function paint(target) {
    target.font = layout.font;
    target.textBaseline = "alphabetic";
    target.textAlign = "center";
    target.lineJoin = "round";
    target.lineCap = "round";
    if (label) {
      roundedRect(target, -layout.width / 2 - padding, top - padding, layout.width + 2 * padding, height + 2 * padding, radius, label);
    }
    const fill = color;
    layout.lines.forEach((line, index) => {
      const rowY = baseline + index * gap;
      if (shadow) {
        target.lineWidth = outline + 3;
        target.strokeStyle = shadow;
        target.strokeText(line, 6 * shadowOffset, rowY + 8 * shadowOffset);
        target.fillStyle = shadow;
        target.fillText(line, 6 * shadowOffset, rowY + 8 * shadowOffset);
      }
      if (edge && stroke) {
        target.strokeStyle = edge;
        target.lineWidth = outline;
        target.strokeText(line, 0, rowY);
      }
      target.fillStyle = fill;
      target.fillText(line, 0, rowY);
    });
  }
  if (curve) {
    const margin = Math.max(padding, outline / 2, layout.size * .09) + 19;
    const bend = curve * Math.min(1, layout.width / 440);
    curvedText(ctx, paint, layout.width + margin * 2, height + margin * 2, bend);
  } else {
    paint(ctx);
  }
  ctx.restore();
}

function roundedRect(ctx, x, y, width, height, radius, color) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  ctx.fillStyle = color;
  ctx.fill();
}

function sparkle(ctx, x, y, radius, color) {
  ctx.beginPath();
  ctx.moveTo(x, y - radius);
  ctx.quadraticCurveTo(x + radius * .17, y - radius * .13, x + radius * .72, y);
  ctx.quadraticCurveTo(x + radius * .15, y + radius * .11, x, y + radius);
  ctx.quadraticCurveTo(x - radius * .17, y + radius * .13, x - radius * .72, y);
  ctx.quadraticCurveTo(x - radius * .15, y - radius * .11, x, y - radius);
  ctx.fillStyle = color;
  ctx.fill();
}

function underline(ctx, x, y, width, colors) {
  ctx.save();
  ctx.lineCap = "round";
  ctx.strokeStyle = colors.pink;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + width * .51, y - 23, x + width, y - 10);
  ctx.stroke();
  ctx.strokeStyle = colors.yellow;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 30, y + 10);
  ctx.quadraticCurveTo(x + width * .72, y - 7, x + width * .87, y - 2);
  ctx.stroke();
  ctx.restore();
}

const stickerNames = [
  "fashion", "beauty", "video", "food", "sale", "sparkle", "bow", "heart", "gem", "star",
  "shine-heart", "wand", "money", "flowers", "sunglasses",
];
const stickers = new Map();

function drawSticker(ctx, type, x, y, size) {
  if (type === "glitter") {
    drawGlitterStars(ctx, x, y, size);
    return;
  }
  const image = stickers.get(type);
  if (!image) {
    sparkle(ctx, x, y, size * .3, "#ed78b4");
    return;
  }
  ctx.save();
  ctx.shadowColor = "#4b234553";
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 4;
  ctx.drawImage(image, x - size / 2, y - size / 2, size, size);
  ctx.restore();
}

function drawGlitterStars(ctx, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 100, size / 100);
  const gradient = ctx.createLinearGradient(-30, -22, 34, 45);
  gradient.addColorStop(0, "#ffdaf1");
  gradient.addColorStop(.43, "#f89fc7");
  gradient.addColorStop(.58, "#ffe9f4");
  gradient.addColorStop(1, "#d66fa4");
  const points = [[4, 17, 26, .2], [-21, -19, 17, -.13], [26, -23, 12, .26]];
  for (const [sx, sy, radius, turn] of points) {
    ctx.beginPath();
    for (let point = 0; point < 10; point++) {
      const angle = -Math.PI / 2 + turn + point * Math.PI / 5;
      const r = point % 2 === 0 ? radius : radius * .47;
      const px = sx + Math.cos(angle) * r;
      const py = sy + Math.sin(angle) * r;
      if (point === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#a95384";
    ctx.lineWidth = 2.5;
    ctx.fillStyle = gradient;
    ctx.fill();
    ctx.stroke();
    sparkle(ctx, sx + 2, sy - 2, radius * .3, "#fff3f9");
  }
  sparkle(ctx, -34, 12, 7, "#ed85bd");
  sparkle(ctx, 27, 35, 8, "#fff0ae");
  ctx.restore();
}

function decorations(ctx, theme, palette, arrangement, hasSub, hasCaption) {
  if (theme === "none") return;
  const sets = {
    glossy: [126, 309, 118, 875, 160, "sparkle", 72],
    ribbon: [877, 296, 107, 132, 155, "bow", 77],
    jewel: [858, 312, 104, 148, 160, "gem", 62],
    sweet: [142, 274, 108, 863, 158, "heart", 81],
    bright: [863, 283, 108, 140, 160, "star", 77],
    minimal: [853, 294, 83, 148, 185, "sparkle", 59],
    collage: [897, 149, 94, 134, 363, "glitter", 88],
    crush: [869, 335, 101, 157, 160, "shine-heart", 82],
    magical: [145, 319, 107, 865, 160, "wand", 82],
    notebook: [863, 343, 91, 153, 164, "glitter", 75],
  };
  const [x, y, size, ax, ay, accent, accentSize] = sets[arrangement];
  const uniqueAccent = theme === accent ? "sparkle" : accent;
  if (arrangement !== "minimal") {
    sparkle(ctx, x + (x < 500 ? -28 : 24), y + 66, 18, palette.pink);
    sparkle(ctx, ax + (ax < 500 ? 16 : -20), ay + 61, 15, palette.yellow);
  }
  if (arrangement === "glossy" && hasSub && !hasCaption) underline(ctx, 412, 453, 176, palette);
  if (arrangement === "jewel") {
    sparkle(ctx, 363, 400, 18, palette.pink);
    sparkle(ctx, 627, 400, 18, palette.yellow);
  }
  drawSticker(ctx, theme, x, y, size);
  drawSticker(ctx, uniqueAccent, ax, ay, accentSize);
}

const fonts = {
  handwritten: "Caveat, cursive", condensed: "Anton, sans-serif", rounded: "DynaPuff, sans-serif",
  narrow: "Bebas, sans-serif", serif: "Playfair, Georgia, serif", script: "Dancing, cursive", simple: "DM Sans, sans-serif",
  geometric: "Outfit, sans-serif", notebook: "Kalam, cursive", brush: "Satisfy, cursive", signature: "Sacramento, cursive",
};

function drawComposition(ctx, input, variant) {
  const colors = palettes[input.palette];
  const { pink, yellow, ink, cream } = colors;
  const { primary, secondary: sub, caption } = input;
  const hasSub = Boolean(sub);
  const isTitle = input.mode === "title";
  const titleY = hasSub ? 225 : caption ? 236 : 262;
  const main = options => lettering(ctx, primary, {
    y: titleY, width: 680, color: ink, size: 185, lines: 2,
    angle: isTitle ? input.tilt : 0, curve: input.curve * (hasSub ? .39 : .68), ...options,
  });
  const secondary = options => lettering(ctx, sub, {
    y: 377, width: 610, color: ink, size: 65, face: fonts.simple, weight: 500,
    angle: input.supportTilt, ...options,
  });
  const price = options => main({ y: 264, width: 700, size: 190, lines: 1, ...options });
  let arrangement;

  switch (variant) {
    case "offsetLayers": {
      const compact = primary.length > 14 || sub.length > 19;
      main({ x: hasSub ? 361 : 500, y: hasSub ? 186 : titleY, width: hasSub ? 519 : 700,
        size: compact ? 153 : 240, maxHeight: 140, face: fonts.geometric, weight: 900,
        color: pink, edge: ink, stroke: 5 });
      secondary({ x: 600, y: compact ? 330 : 321, width: 645, size: compact ? 103 : 165, lines: 2, maxHeight: 105,
        face: fonts.geometric, weight: 900, color: cream, edge: ink, stroke: 6 });
      arrangement = "collage";
      break;
    }
    case "scriptMix":
      main({ face: fonts.geometric, weight: 900, size: 194, color: pink, edge: cream, stroke: 12, shadow: ink });
      secondary({ face: fonts.brush, weight: 400, size: 93, color: yellow, edge: ink, stroke: 8 });
      arrangement = "crush";
      break;
    case "bigSmall":
      main({ x: hasSub ? 410 : 500, y: hasSub ? 195 : titleY, width: 595,
        face: fonts.condensed, size: 195, maxHeight: 143, color: ink, label: pink, padding: 19 });
      secondary({ x: 596, y: 340, width: 596, size: 89, lines: 2, maxHeight: 99,
        face: fonts.geometric, weight: 750, color: cream, edge: ink, stroke: 8 });
      arrangement = "collage";
      break;
    case "markerNote":
      main({ face: fonts.geometric, weight: 900, size: 192, color: yellow, edge: ink, stroke: 12 });
      secondary({ face: fonts.notebook, weight: 400, size: 78, color: ink, label: pink, padding: 11, radius: 12 });
      arrangement = "notebook";
      break;
    case "romance":
      main({ face: fonts.serif, weight: 800, size: 174, color: pink, edge: ink, stroke: 7 });
      secondary({ face: fonts.signature, weight: 400, size: 125, color: ink, label: yellow, padding: 12 });
      arrangement = "crush";
      break;
    case "doubleEditorial":
      main({ face: fonts.serif, weight: 900, size: 164, color: cream, edge: ink, stroke: 10, shadow: ink });
      secondary({ face: fonts.brush, weight: 400, size: 89, color: ink, label: pink, padding: 12 });
      arrangement = "jewel";
      break;
    case "softMarker":
      main({ face: fonts.brush, size: 177, color: pink, edge: ink, stroke: 10, shadow: cream });
      secondary({ face: fonts.geometric, weight: 700, size: 67, color: ink, label: yellow, padding: 11 });
      arrangement = "magical";
      break;
    case "roseStack":
      main({ size: 193, face: fonts.geometric, weight: 900, color: ink });
      secondary({ face: fonts.signature, weight: 400, size: 127, color: pink, edge: ink, stroke: 6 });
      arrangement = "notebook";
      break;
    case "pop":
      main({ y: hasSub ? 226 : titleY, size: 218, color: pink, edge: cream, stroke: 23, shadow: ink });
      secondary({ face: fonts.handwritten, weight: 700, size: 101, color: yellow, edge: ink, stroke: 9 });
      arrangement = "glossy";
      break;
    case "layer":
      main({ x: 469, size: 192, color: pink, edge: ink, stroke: 8 });
      secondary({ x: 541, size: 89, face: "Ronda, sans-serif", weight: 400, color: yellow, edge: ink, stroke: 8 });
      arrangement = "minimal";
      break;
    case "editorial":
      main({ face: fonts.serif, weight: 800, size: 167, color: cream, edge: ink, stroke: 8 });
      secondary({ face: fonts.handwritten, weight: 700, size: 90, color: ink, label: pink, padding: 12 });
      arrangement = "jewel";
      break;
    case "sticker":
      main({ face: fonts.condensed, size: 160, color: ink, label: yellow, padding: 23, radius: 21 });
      secondary({ face: fonts.simple, weight: 650, size: 70, color: ink, label: pink, padding: 12 });
      arrangement = "minimal";
      break;
    case "stack":
      main({ face: fonts.narrow, size: 200, color: pink, edge: cream, stroke: 16, shadow: ink });
      secondary({ label: yellow, padding: 13, size: 58, weight: 600 });
      arrangement = "bright";
      break;
    case "outline":
      main({ size: 189, color: cream, edge: ink, stroke: 15 });
      secondary({ face: fonts.handwritten, weight: 700, size: 102, color: pink, edge: ink, stroke: 8 });
      arrangement = "minimal";
      break;
    case "ribbon":
      main({ size: 153, color: yellow, label: ink, padding: 21 });
      secondary({ label: pink, size: 59, padding: 11 });
      arrangement = "ribbon";
      break;
    case "clean":
      main({ face: fonts.condensed, size: 177, color: ink });
      secondary({ size: 62, weight: 400 });
      if (hasSub) roundedRect(ctx, 457, 427, 86, 6, 3, pink);
      arrangement = "minimal";
      break;
    case "pinkScript":
      main({ face: fonts.script, weight: 700, size: 205, color: pink, edge: ink, stroke: 8 });
      secondary({ face: fonts.simple, size: 65, color: ink, label: yellow, padding: 12 });
      arrangement = "sweet";
      break;
    case "creamPop":
      main({ face: fonts.rounded, weight: 700, size: 176, color: yellow, edge: ink, stroke: 12, shadow: pink });
      secondary({ face: fonts.handwritten, size: 98, weight: 700, color: ink });
      arrangement = "glossy";
      break;
    case "whiteLayers":
      main({ x: 468, size: 190, color: cream, edge: ink, stroke: 10 });
      secondary({ x: 540, face: "Ronda, sans-serif", size: 84, weight: 400, color: pink, edge: ink, stroke: 8 });
      arrangement = "minimal";
      break;
    case "softEditorial":
      main({ face: fonts.serif, weight: 800, size: 166, color: ink, label: yellow, padding: 15 });
      secondary({ face: fonts.script, weight: 700, size: 96, color: ink, label: pink, padding: 10 });
      arrangement = "jewel";
      break;
    case "banner":
      price({ face: fonts.condensed, size: 168, color: yellow, label: pink, padding: 28, radius: 4 });
      arrangement = "minimal";
      break;
    case "priceSticker":
      price({ face: fonts.condensed, size: 183, color: pink, edge: cream, stroke: 24, shadow: ink });
      arrangement = "glossy";
      break;
    case "priceOutline":
      price({ size: 185, color: cream, edge: ink, stroke: 15 });
      arrangement = "minimal";
      break;
    case "priceRibbon":
      price({ color: ink, label: yellow, padding: 24, radius: 19, face: fonts.narrow, size: 179, edge: yellow, stroke: 7, shadow: pink });
      arrangement = "ribbon";
      break;
    case "pricePop":
      price({ color: yellow, edge: ink, stroke: 13, shadow: pink });
      arrangement = "glossy";
      break;
    case "pricePastel":
      price({ color: pink, edge: ink, stroke: 12, face: fonts.rounded, weight: 700, size: 168 });
      arrangement = "sweet";
      break;
    case "priceCard":
      price({ label: pink, color: cream, edge: ink, stroke: 10, padding: 22, radius: 22, size: 160 });
      arrangement = "bright";
      break;
    case "priceClassic":
      price({ color: ink, label: pink, padding: 23, radius: 11, face: fonts.narrow, size: 185 });
      arrangement = "minimal";
      break;
    case "priceCream":
      price({ color: cream, edge: pink, stroke: 18, shadow: ink, size: 179 });
      arrangement = "sweet";
      break;
    case "priceYellow":
      price({ color: ink, label: yellow, padding: 27, radius: 4, face: fonts.condensed, size: 164 });
      arrangement = "minimal";
      break;
    case "priceClean":
      price({ color: ink, face: fonts.condensed, size: 184 });
      roundedRect(ctx, 427, 368, 146, 8, 4, pink);
      arrangement = "minimal";
      break;
    case "priceEditorial":
      price({ face: fonts.serif, weight: 800, size: 183, color: cream, edge: ink, stroke: 10, shadow: pink });
      arrangement = "jewel";
      break;
  }

  if (caption) lettering(ctx, caption, {
    x: variant === "offsetLayers" ? 615 : 500, y: 465, width: 630, size: 53,
    face: fonts.geometric, weight: 800, color: pink, edge: ink, stroke: 5, angle: input.supportTilt,
  });
  if (arrangement) decorations(ctx, matchedTheme(input), colors, arrangement, hasSub, Boolean(caption));
}

function renderedScene(input, variant, scale) {
  const canvas = document.createElement("canvas");
  const extra = input.tilt || input.supportTilt ? 270 : 0;
  canvas.width = Math.round((1000 + extra) * scale);
  canvas.height = Math.round((540 + extra * 2) * scale);
  const context = canvas.getContext("2d", { willReadFrequently: true });
  context.scale(scale, scale);
  context.translate(500 + extra / 2, 270 + extra);
  if (input.mode === "price") context.rotate(input.tilt * Math.PI / 180);
  context.translate(-500, -270);
  drawComposition(context, input, variant);
  return canvas;
}

function trimTransparent(source) {
  const { width, height } = source;
  const data = source.getContext("2d").getImageData(0, 0, width, height).data;
  let x0 = width, x1 = -1, y0 = height, y1 = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] === 0) continue;
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);
    }
  }
  if (x1 < x0) throw new Error("El diseño está vacío.");
  const margin = Math.max(2, Math.round(width * .011));
  const canvas = document.createElement("canvas");
  canvas.width = x1 - x0 + 1 + margin * 2;
  canvas.height = y1 - y0 + 1 + margin * 2;
  canvas.getContext("2d").drawImage(source, margin - x0, margin - y0);
  return canvas;
}

function paintPreview(canvas, art, padding) {
  const context = canvas.getContext("2d");
  context.clearRect(0, 0, canvas.width, canvas.height);
  const fit = Math.min((canvas.width - padding * 2) / art.width, (canvas.height - padding * 2) / art.height);
  const width = art.width * fit;
  const height = art.height * fit;
  context.drawImage(art, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
}

function currentInput() {
  const draft = readDraft();
  const clean = text => text.trim().replace(/\s+/g, " ");
  return {
    mode: state.mode,
    primary: clean(draft.primary), secondary: clean(draft.secondary ?? ""), caption: clean(draft.caption ?? ""),
    palette: state.palette, theme: field.theme.value,
    ...readAdjustments(),
  };
}

function showSelected(index) {
  state.selected = index;
  const selected = state.variants[index];
  [...field["variation-list"].children].forEach((button, position) => {
    button.setAttribute("aria-pressed", String(index === position));
  });
  field["variant-name"].textContent = selected.name;
  const canvas = field["preview-canvas"];
  canvas.width = 1160;
  canvas.height = 525;
  canvas.setAttribute("aria-label", [state.input.primary, state.input.secondary, state.input.caption, selected.name].filter(Boolean).join(" · "));
  paintPreview(canvas, selected.art, 35);
  selected.exportArt ??= trimTransparent(renderedScene(state.input, selected.variant, 2.65));
  field.dimensions.textContent = `${selected.exportArt.width} × ${selected.exportArt.height} px`;
  field.download.disabled = false;
}

function generate(announce, keepSelection = false, source = currentInput()) {
  if (!state.ready) return;
  if (!source.primary || (source.mode === "price" && !/\d/.test(source.primary))) {
    field.status.textContent = state.mode === "price" ? "Escribe un precio con números, por ejemplo $46,000." : "Escribe el título.";
    field["primary-input"].focus();
    return;
  }
  cancelAnimationFrame(adjustmentFrame);
  state.input = source;
  const start = state.batch * batchSize;
  const styles = layouts[state.mode].slice(start, start + batchSize);
  state.variants = styles.map(([variant, name]) => ({
    name, variant, art: trimTransparent(renderedScene(source, variant, .82)),
  }));
  field["variation-list"].replaceChildren(...state.variants.map(({ name, art }, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "variation-card";
    button.setAttribute("aria-pressed", "false");
    const sample = document.createElement("canvas");
    sample.width = 480;
    sample.height = 230;
    sample.className = "variation-art";
    sample.setAttribute("aria-hidden", "true");
    paintPreview(sample, art, 13);
    const label = document.createElement("span");
    label.className = "variation-label";
    label.textContent = name;
    const mark = document.createElement("span");
    mark.className = "selection-mark";
    mark.setAttribute("aria-hidden", "true");
    mark.textContent = "✓";
    label.append(mark);
    button.append(sample, label);
    button.addEventListener("click", () => {
      showSelected(index);
      field.status.textContent = `${name} seleccionado.`;
    });
    return button;
  }));
  showSelected(keepSelection ? state.selected : 0);
  if (announce) field.status.textContent = `${state.variants.length} combinaciones listas para elegir.`;
}

function renderPalettes() {
  field["palette-options"].replaceChildren(...palettes.map((palette, index) => {
    const button = document.createElement("button");
    button.className = "palette-button";
    button.type = "button";
    button.title = palette.name;
    button.setAttribute("aria-label", palette.name);
    const swatch = document.createElement("span");
    swatch.setAttribute("aria-hidden", "true");
    swatch.style.setProperty("--paper-a", palette.pink);
    swatch.style.setProperty("--paper-b", palette.yellow);
    button.append(swatch);
    button.setAttribute("aria-pressed", String(state.palette === index));
    button.addEventListener("click", () => {
      state.palette = index;
      [...field["palette-options"].children].forEach((item, position) => {
        item.setAttribute("aria-pressed", String(position === index));
      });
      save();
      if (currentInput().primary) generate(false, true);
    });
    return button;
  }));
}

document.querySelectorAll(".mode-button").forEach(button => {
  button.addEventListener("click", () => {
    if (state.mode === button.dataset.mode) return;
    state.drafts[state.mode] = readDraft();
    state.mode = button.dataset.mode;
    state.batch = 0;
    syncMode();
    save();
    if (currentInput().primary) {
      generate(false);
    } else {
      state.variants = [];
      field["variation-list"].replaceChildren();
      const canvas = field["preview-canvas"];
      canvas.getContext("2d").clearRect(0, 0, canvas.width, canvas.height);
      field["variant-name"].textContent = "Sin diseño";
      field.dimensions.textContent = "";
      field.download.disabled = true;
    }
    field.status.textContent = "";
  });
});

document.querySelectorAll(".bg-button").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".bg-button").forEach(item => item.setAttribute("aria-pressed", String(button === item)));
    field.stage.classList.toggle("checker", button.dataset.background === "checker");
    field.stage.classList.toggle("dark", button.dataset.background === "dark");
  });
});

field["editor-form"].addEventListener("submit", event => {
  event.preventDefault();
  state.batch = 0;
  generate(true);
});
field["editor-form"].addEventListener("input", () => {
  state.drafts[state.mode] = readDraft();
  save();
});
field.theme.addEventListener("change", () => {
  save();
  if (currentInput().primary) generate(false, true);
});
field.more.addEventListener("click", () => {
  if (!field["editor-form"].reportValidity()) return;
  state.batch = (state.batch + 1) % Math.ceil(layouts[state.mode].length / batchSize);
  generate(true);
});

function readAdjustments() {
  const tilt = Number(field.tilt.value);
  const supportTilt = state.mode === "title" ? Number(field["support-tilt"].value) : 0;
  const curve = Number(field.curve.value);
  field["tilt-value"].value = `${tilt}°`;
  field["support-tilt-value"].value = `${supportTilt}°`;
  field["curve-value"].value = `${curve}%`;
  field.straighten.disabled = !tilt && !supportTilt && !curve;
  return { tilt, supportTilt, curve };
}

let adjustmentFrame = 0;
function previewAdjustment(event) {
  if (state.mode === "title" && field["link-tilt"].checked) {
    if (event.target === field.tilt) field["support-tilt"].value = field.tilt.value;
    if (event.target === field["support-tilt"]) field.tilt.value = field["support-tilt"].value;
  }
  const adjustments = readAdjustments();
  const selected = state.variants[state.selected];
  if (!selected) return;
  state.input = { ...state.input, ...adjustments };
  selected.exportArt = null;
  field.dimensions.textContent = "Ajustando vista previa…";
  cancelAnimationFrame(adjustmentFrame);
  adjustmentFrame = requestAnimationFrame(() => {
    const art = trimTransparent(renderedScene(state.input, selected.variant, .92));
    paintPreview(field["preview-canvas"], art, 35);
  });
}

function commitAdjustment() {
  const adjustments = readAdjustments();
  cancelAnimationFrame(adjustmentFrame);
  if (state.input && state.variants.length) generate(false, true, { ...state.input, ...adjustments });
}

for (const control of [field.tilt, field["support-tilt"], field.curve]) {
  control.addEventListener("input", previewAdjustment);
  control.addEventListener("change", commitAdjustment);
}
field["link-tilt"].addEventListener("change", () => {
  if (!field["link-tilt"].checked) return;
  field["support-tilt"].value = field.tilt.value;
  commitAdjustment();
});
field.straighten.addEventListener("click", () => {
  field["support-tilt"].value = "0";
  field.tilt.value = "0";
  field.curve.value = "0";
  commitAdjustment();
});

field.download.addEventListener("click", () => {
  const selected = state.variants[state.selected];
  if (!selected) return;
  selected.exportArt ??= trimTransparent(renderedScene(state.input, selected.variant, 2.65));
  field.dimensions.textContent = `${selected.exportArt.width} × ${selected.exportArt.height} px`;
  const filename = state.input.primary.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 46) || "diseno";
  selected.exportArt.toBlob(blob => {
    if (!blob) {
      field.status.textContent = "No se pudo preparar el PNG. Intenta descargarlo otra vez.";
      return;
    }
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${filename}-title-style.png`;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    field.status.textContent = "PNG transparente preparado.";
  }, "image/png");
});

syncMode();
renderPalettes();
field.generate.disabled = true;
field.more.disabled = true;
Promise.allSettled([
  ...[ "100px Ronda", "100px Anton", "700 100px Caveat", "700 100px DynaPuff",
    "600 100px DynaPuff", "100px Bebas", "800 100px Playfair", "700 100px Dancing", "400 100px DM Sans", "500 100px DM Sans", "600 100px DM Sans",
    "900 100px Outfit", "800 100px Outfit", "750 100px Outfit", "700 100px Outfit",
    "100px Kalam", "100px Satisfy", "100px Sacramento",
  ].map(face => document.fonts.load(face)),
  ...stickerNames.map(async name => {
    const image = new Image();
    image.src = `./assets/stickers/${name}.png`;
    await image.decode();
    stickers.set(name, image);
  }),
]).then(() => {
  state.ready = true;
  field.generate.disabled = false;
  field.more.disabled = false;
  if (currentInput().primary) generate(false);
  else {
    field["variant-name"].textContent = "Sin diseño";
    field.dimensions.textContent = "";
  }
});
