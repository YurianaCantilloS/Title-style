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
const maxStickers = 12;
const defaultTitle = { primary: "Looks", secondary: "que sí repetiría", caption: "" };
const defaultPrice = "$150,000";

const field = Object.fromEntries(
  ["primary-input", "secondary-input", "secondary-field", "caption-input", "caption-field", "primary-label", "editor-form",
   "palette-options", "sticker-list", "sticker-count", "sticker-help", "stickers-auto", "stickers-none", "preview-canvas", "stage", "variant-name", "dimensions", "download", "variation-list", "more",
   "status", "generate", "tilt", "tilt-label", "support-tilt", "support-tilt-value", "support-tilt-field",
   "link-tilt", "link-tilt-field", "sticker-handles", "move-help", "upload-button", "upload-files", "element-controls", "active-element", "element-size", "element-size-value", "element-angle", "element-angle-value", "tracking", "tracking-value", "leading", "leading-value", "leading-field", "word-gap", "word-gap-value", "line-gap", "line-gap-value", "line-gap-field", "outline-width", "outline-width-value", "outline-mode", "outline-color", "curve", "tilt-value", "curve-value", "straighten"].map(id => [id, document.getElementById(id)])
);
const storageKey = "recorta-studio:preferences";
const spacingControls = ["word-gap", "line-gap", "tracking", "leading"];
let saved = {};
try { saved = JSON.parse(localStorage.getItem(storageKey) || "{}") || {}; } catch {}
const previouslySavedPrice = saved.price?.primary;
const previouslySavedAmount = saved.price?.price;
const migratedPrice = typeof previouslySavedAmount === "string"
  ? (/\d/.test(previouslySavedAmount) ? previouslySavedAmount
    : typeof previouslySavedPrice === "string" && /\d/.test(previouslySavedPrice) ? previouslySavedPrice : "")
  : typeof previouslySavedPrice === "string" ? previouslySavedPrice : defaultPrice;
const legacyStickers = {
  beauty: "spa", video: "wand", food: "matcha", sale: "gift", bow: "gift",
  gem: "glitter", flowers: "heart", sunglasses: "fashion",
};
const stickerIds = new Set(stickerCatalog.map(({ id }) => id));
const savedTheme = legacyStickers[saved.theme] ?? saved.theme;
const savedStickers = Array.isArray(saved.stickers)
  ? [...new Set(saved.stickers.filter(id => stickerIds.has(id) || (typeof id === "string" && id.startsWith("local-"))))].slice(0, maxStickers)
  : saved.stickers === null ? null
    : savedTheme === "none" ? [] : stickerIds.has(savedTheme) ? [savedTheme] : null;
const state = {
  mode: saved.mode === "price" ? "price" : "title",
  drafts: { title: { ...defaultTitle, ...saved.title }, price: { primary: migratedPrice } },
  palette: Number.isInteger(saved.palette) && palettes[saved.palette] ? saved.palette : 0,
  stickers: savedStickers,
  positions: saved.positions ?? {},
  batch: 0, selected: 0, variants: [], input: null, ready: false,
};

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({
      ...state.drafts, mode: state.mode, palette: state.palette, stickers: state.stickers, positions: state.positions,
      spacing: Object.fromEntries(spacingControls.map(id => [id, field[id].value])),
    }));
  } catch {}
}

const themes = [
  ["fashion", /outfit|looks?|ropa|moda|vestid|blusa|falda|zapato|jeans|armario|estilo|bolso/iu],
  ["spa", /maquill|belleza|skincare|gloss|uñas|perfume|labial|piel|pestañ|cabello/iu],
  ["wand", /video|v[ií]deo|edici[oó]n|editar|capcut|reel|c[aá]mara|vlog|grabaci[oó]n/iu],
  ["matcha", /matcha|gat[oa]|receta|comida|cena|almuerzo|desayuno|caf[eé]|cafeter|postre|pastel|pizza|hamburg|cocina/iu],
  ["gift", /billetes|dinero|oferta|promo|descuento|ahorr|precio|rebaja|[$€]/iu],
];
function matchedTheme(input) {
  if (input.mode === "price") return "gift";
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
  field["line-gap-field"].hidden = isPrice;
  field["leading-field"].hidden = isPrice;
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

function fitText(ctx, value, width, maxSize, face, weight, maxLines, maxHeight, wordGap, tracking, leading) {
  const paragraphs = value.split("\n");
  maxLines = Math.max(maxLines, paragraphs.length);
  const result = (size, allowWrap) => {
    ctx.font = `${weight} ${size}px ${face}`;
    ctx.wordSpacing = `${size * wordGap / 400}px`;
    ctx.letterSpacing = `${size * tracking / 700}px`;
    const lines = [];
    for (const paragraph of paragraphs) {
      let row = "";
      for (const word of paragraph.split(/\s+/)) {
        const next = row ? row + " " + word : word;
        if (allowWrap && row && ctx.measureText(next).width > width) {
          lines.push(row);
          row = word;
        } else {
          row = next;
        }
      }
      lines.push(row);
    }
    const measured = lines.map(line => ctx.measureText(line).width);
    return { lines, width: Math.max(...measured), size, font: ctx.font, spacing: ctx.wordSpacing, tracking: ctx.letterSpacing };
  };
  if (maxLines > 1) {
    const single = result(maxSize, false);
    if (single.lines.length === 1 && single.width <= width) return single;
  }
  for (let size = maxSize; size > 9; size -= 2) {
    const layout = result(size, maxLines > 1);
    if (layout.lines.length > maxLines || layout.width > width) continue;
    if (layout.lines.length === 1) return layout;
    const bounds = layout.lines.map(line => ctx.measureText(line));
    const ascent = Math.max(...bounds.map(metric => metric.actualBoundingBoxAscent));
    const descent = Math.max(...bounds.map(metric => metric.actualBoundingBoxDescent));
    const height = ascent + descent + (bounds.length - 1) * size * leading;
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
  color, edge, stroke = 0, shadow, wordGap = 0, tracking = 0, leading = 1, angle = 0, curve = 0, lines = 1, maxHeight = 178, label, highlight, padding = 20, radius = 16,
}) {
  if (!text) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle * Math.PI / 180);
  const layout = fitText(ctx, text, width, size, face, weight, lines, maxHeight, wordGap, tracking, leading);
  ctx.font = layout.font;
  ctx.wordSpacing = layout.spacing;
  ctx.letterSpacing = layout.tracking;
  const gap = layout.size * leading * (face.startsWith("Caveat") ? 1.03 : 0.94);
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
    target.wordSpacing = layout.spacing;
    target.letterSpacing = layout.tracking;
    target.textBaseline = "alphabetic";
    target.textAlign = "center";
    target.lineJoin = "round";
    target.lineCap = "round";
    if (label) {
      roundedRect(target, -layout.width / 2 - padding, top - padding, layout.width + 2 * padding, height + 2 * padding, radius, label);
    }
    if (highlight) {
      const markWidth = layout.width * .94;
      const center = baseline + gap * (layout.lines.length - 1) - layout.size * .12;
      const thickness = Math.max(8, layout.size * .23);
      target.fillStyle = highlight;
      target.beginPath();
      target.moveTo(-markWidth / 2 + 9, center - thickness / 2);
      target.quadraticCurveTo(0, center - thickness * .77, markWidth / 2, center - thickness / 2);
      target.quadraticCurveTo(markWidth / 2 + 12, center - thickness * .05, markWidth / 2 - 6, center + thickness / 2);
      target.quadraticCurveTo(0, center + thickness * .34, -markWidth / 2, center + thickness / 2);
      target.quadraticCurveTo(-markWidth / 2 - 10, center + thickness * .13, -markWidth / 2 + 9, center - thickness / 2);
      target.fill();
    }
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
      target.fillStyle = color;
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

// The reference JPEGs are kept intact. Prepare reusable transparent layers for compositing.
const stickers = new Map();

function prepareSticker(image, whiteFloor) {
  const layer = document.createElement("canvas");
  const scale = Math.min(1, 450 / Math.max(image.naturalWidth, image.naturalHeight));
  const width = layer.width = Math.round(image.naturalWidth * scale);
  const height = layer.height = Math.round(image.naturalHeight * scale);
  const ctx = layer.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(image, 0, 0, width, height);
  const pixels = ctx.getImageData(0, 0, width, height);
  const { data } = pixels;
  const count = width * height;
  const empty = new Uint8Array(count);
  const queue = new Int32Array(count);
  let tail = 0;

  function visit(point) {
    if (empty[point]) return;
    const offset = point * 4;
    const red = data[offset];
    const green = data[offset + 1];
    const blue = data[offset + 2];
    const low = Math.min(red, green, blue);
    if (low < whiteFloor || Math.max(red, green, blue) - low > 14) return;
    empty[point] = 1;
    queue[tail++] = point;
  }

  for (let x = 0; x < width; x++) {
    visit(x);
    visit((height - 1) * width + x);
  }
  for (let y = 1; y < height - 1; y++) {
    visit(y * width);
    visit(y * width + width - 1);
  }
  for (let head = 0; head < tail; head++) {
    const point = queue[head];
    const x = point % width;
    if (x > 0) visit(point - 1);
    if (x < width - 1) visit(point + 1);
    if (point >= width) visit(point - width);
    if (point < count - width) visit(point + width);
  }

  let left = width, top = height, right = -1, bottom = -1;
  for (let point = 0; point < count; point++) {
    const offset = point * 4;
    if (empty[point]) {
      data[offset + 3] = 0;
      continue;
    }
    const x = point % width;
    const y = Math.floor(point / width);
    const adjacent = (x > 0 && empty[point - 1]) || (x < width - 1 && empty[point + 1])
      || (y > 0 && empty[point - width]) || (y < height - 1 && empty[point + width]);
    if (adjacent) {
      const darkness = 255 - Math.min(data[offset], data[offset + 1], data[offset + 2]);
      data[offset + 3] = Math.min(255, Math.round(darkness * 7));
    }
    if (data[offset + 3] < 25) continue;
    left = Math.min(left, x);
    right = Math.max(right, x);
    top = Math.min(top, y);
    bottom = Math.max(bottom, y);
  }
  ctx.putImageData(pixels, 0, 0);
  if (right < left) return layer;
  const cropped = document.createElement("canvas");
  cropped.width = right - left + 1;
  cropped.height = bottom - top + 1;
  cropped.getContext("2d").drawImage(layer, -left, -top);
  return cropped;
}

function drawSticker(ctx, type, x, y, size, angle = 0) {
  const image = stickers.get(type);
  if (!image) return;
  const scale = size / Math.max(image.width, image.height);
  const width = image.width * scale;
  const height = image.height * scale;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle * Math.PI / 180);
  ctx.drawImage(image, -width / 2, -height / 2, width, height);
  ctx.restore();
}

function decorations(ctx, input, palette, arrangement, hasSub) {
  if (input.stickers?.length === 0) return;
  const sets = {
    glossy: [130, 307, 132, 873, 141, "sparkle", 81],
    ribbon: [876, 305, 139, 131, 153, "gift", 91],
    jewel: [865, 306, 137, 154, 155, "glitter", 86],
    sweet: [135, 284, 135, 860, 156, "heart", 88],
    bright: [867, 296, 136, 140, 148, "sparkle", 88],
    minimal: [868, 297, 111, 141, 176, "sparkle", 70],
    collage: [892, 139, 126, 137, 350, "glitter", 90],
    crush: [858, 310, 149, 154, 156, "heart", 89],
    magical: [140, 312, 139, 861, 154, "wand", 88],
    notebook: [862, 325, 133, 151, 146, "glitter", 88],
  };
  const [x, y, size, ax, ay, accent, accentSize] = sets[arrangement];
  if (input.stickers !== null) {
    const slots = [[x, y, size], [ax, ay, accentSize + 17],
      [x, y < 240 ? 387 : 117, 87], [ax, ay < 240 ? 414 : 113, 83],
      [280, 76, 72], [500, 70, 73], [720, 78, 73], [82, 265, 65], [918, 265, 65],
      [283, 464, 70], [500, 477, 70], [717, 469, 72]];
    const transform = ctx.getTransform();
    ctx.canvas.stickerPoints = input.stickers.map((id, index) => {
      const [defaultX, defaultY, stickerSize] = slots[index];
      const point = input.positions[id];
      const size = Math.min(365, stickerSize * (point?.scale ?? 100) / 100);
      const inset = Math.min(220, size * .70 + 5);
      const x = Math.min(1000 - inset, Math.max(inset, point?.x ?? defaultX));
      const y = Math.min(540 - inset, Math.max(inset, point?.y ?? defaultY));
      drawSticker(ctx, id, x, y, size, point?.angle ?? 0);
      return { id, x, y, size, screen: transform.transformPoint({ x, y }) };
    });
    return;
  }
  if (arrangement === "glossy" && hasSub && !input.caption) underline(ctx, 412, 453, 176, palette);
  const theme = matchedTheme(input);
  drawSticker(ctx, theme, x, y, size);
  drawSticker(ctx, theme === accent ? (theme === "sparkle" ? "glitter" : "sparkle") : accent, ax, ay, accentSize);
}

const fonts = {
  handwritten: "Caveat, cursive", condensed: "Anton, sans-serif", rounded: "DynaPuff, sans-serif",
  narrow: "Bebas, sans-serif", serif: "Playfair, Georgia, serif", script: "Dancing, cursive", simple: "DM Sans, sans-serif",
  editorial: "Fraunces, Georgia, serif", geometric: "Outfit, sans-serif", notebook: "Kalam, cursive", brush: "Satisfy, cursive", signature: "Sacramento, cursive",
};

function drawComposition(ctx, input, variant) {
  const colors = palettes[input.palette];
  const { pink, yellow, ink, cream } = colors;
  const { primary, secondary: sub, caption } = input;
  const hasSub = Boolean(sub);
  const isTitle = input.mode === "title";
  const titleY = hasSub ? 225 : caption ? 236 : 262;
  const renderLettering = (text, options) => {
    const edge = input.outlineColor || options.edge || (colors.ink === options.color ? cream : ink);
    lettering(ctx, text, {
      ...options, wordGap: input.wordGap, tracking: input.tracking, leading: input.leading, edge,
      stroke: input.outlineWidth < 0 ? options.stroke ?? (input.outlineColor ? 6 : 0) : input.outlineWidth,
    });
  };
  const main = options => renderLettering(primary, {
    y: titleY, width: 680, color: ink, size: 185, lines: 2,
    angle: isTitle ? input.tilt : 0, curve: input.curve * (hasSub ? .39 : .68), ...options,
  });
  const secondary = options => renderLettering(sub, {
    y: 377, width: 610, color: ink, size: 65, face: fonts.simple, weight: 500,
    angle: input.supportTilt, ...options, y: (options.y ?? 377) + input.lineGap,
  });
  const price = options => main({ y: 264, width: 700, size: 190, lines: 1, ...options });
  let arrangement;

  switch (variant) {
    case "offsetLayers": {
      const compact = primary.length > 14 || sub.length > 19;
      main({ x: hasSub ? 361 : 500, y: hasSub ? 186 : titleY, width: hasSub ? 519 : 700,
        size: compact ? 153 : 240, maxHeight: 140, face: fonts.geometric, weight: 900,
        color: pink, edge: ink, stroke: 10 });
      secondary({ x: 600, y: compact ? 330 : 321, width: 645, size: compact ? 103 : 165, lines: 2, maxHeight: 105,
        face: fonts.geometric, weight: 900, color: cream, edge: ink, stroke: 13 });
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
      secondary({ face: fonts.notebook, weight: 400, size: 82, color: ink, highlight: pink, edge: cream, stroke: 4 });
      arrangement = "notebook";
      break;
    case "romance":
      main({ y: hasSub ? 226 : titleY, face: fonts.editorial, weight: 750, size: 182, color: ink, edge: cream, stroke: 8 });
      secondary({ y: 349, face: fonts.script, weight: 700, size: 106, color: ink, edge: cream, stroke: 8, highlight: pink });
      arrangement = "crush";
      break;
    case "doubleEditorial":
      main({ y: hasSub ? 223 : titleY, face: fonts.editorial, weight: 750, size: 179, color: cream, edge: ink, stroke: 10 });
      secondary({ y: 350, face: fonts.brush, weight: 400, size: 95, color: ink, edge: cream, stroke: 8, highlight: yellow });
      arrangement = "jewel";
      break;
    case "softMarker":
      main({ face: fonts.brush, size: 177, color: pink, edge: ink, stroke: 10, shadow: cream });
      secondary({ face: fonts.geometric, weight: 700, size: 67, color: ink, highlight: yellow, edge: cream, stroke: 4 });
      arrangement = "magical";
      break;
    case "roseStack":
      main({ size: 193, face: fonts.geometric, weight: 900, color: ink, edge: cream, stroke: 8 });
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
      secondary({ face: fonts.handwritten, weight: 700, size: 92, color: ink, highlight: pink, edge: cream, stroke: 4 });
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
      main({ face: fonts.condensed, size: 177, color: ink, edge: cream, stroke: 8 });
      secondary({ size: 62, weight: 500, edge: cream, stroke: 6 });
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
      secondary({ face: fonts.handwritten, size: 98, weight: 700, color: ink, edge: cream, stroke: 7 });
      arrangement = "glossy";
      break;
    case "whiteLayers":
      main({ x: 468, size: 190, color: cream, edge: ink, stroke: 10 });
      secondary({ x: 540, face: "Ronda, sans-serif", size: 84, weight: 400, color: pink, edge: ink, stroke: 8 });
      arrangement = "minimal";
      break;
    case "softEditorial":
      main({ face: fonts.serif, weight: 800, size: 166, color: ink, label: yellow, padding: 15 });
      secondary({ face: fonts.script, weight: 700, size: 100, color: ink, highlight: pink, edge: cream, stroke: 4 });
      arrangement = "jewel";
      break;
    case "banner":
      price({ face: fonts.condensed, size: 168, color: yellow, edge: ink, stroke: 6, label: pink, padding: 28, radius: 4 });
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

  if (caption) renderLettering(caption, {
    x: variant === "offsetLayers" ? 615 : 500, y: 465 + input.lineGap * .55, width: 630, size: 53,
    face: fonts.geometric, weight: 800, color: pink, edge: ink, stroke: 5, angle: input.supportTilt,
  });
  if (arrangement) decorations(ctx, input, colors, arrangement, hasSub);
}

function renderedScene(input, variant, scale) {
  const canvas = document.createElement("canvas");
  const extra = input.tilt || input.supportTilt ? 270 : input.lineGap > 0 ? 70 : 0;
  canvas.width = Math.round((1000 + extra) * scale);
  canvas.height = Math.round((540 + extra * 2) * scale);
  const context = canvas.getContext("2d", { willReadFrequently: true });
  context.scale(scale, scale);
  context.translate(500 + extra / 2, 270 + extra);
  if (input.mode === "price") context.rotate(input.tilt * Math.PI / 180);
  context.translate(-500, -270);
  canvas.sceneTransform = context.getTransform();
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
  const x = (canvas.width - width) / 2;
  const y = (canvas.height - height) / 2;
  context.drawImage(art, x, y, width, height);
  return { x, y, fit };
}

let placementView;
let stickerDrag;
let placementFrame = 0;

function paintMainPreview(selected, forceHandles = false) {
  const canvas = field["preview-canvas"];
  const overlay = field["sticker-handles"];
  const scene = renderedScene(state.input, selected.variant, .86);
  const points = scene.stickerPoints ?? [];
  const art = points.length ? scene : trimTransparent(scene);
  const fit = paintPreview(canvas, art, 35);
  placementView = { ...fit, inverse: scene.sceneTransform.inverse(), points };
  if (forceHandles || overlay.children.length !== points.length) {
    overlay.replaceChildren(...points.map(({ id }) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "sticker-handle";
      button.dataset.id = id;
      button.setAttribute("aria-label", `Mover ${stickerCatalog.find(sticker => sticker.id === id).name}`);
      button.setAttribute("aria-describedby", "move-help");
      return button;
    }));
  }
  for (const [index, point] of points.entries()) {
    const button = overlay.children[index];
    const size = point.size * Math.hypot(scene.sceneTransform.a, scene.sceneTransform.b) * fit.fit;
    button.style.left = `${100 * (fit.x + point.screen.x * fit.fit) / canvas.width}%`;
    button.style.top = `${100 * (fit.y + point.screen.y * fit.fit) / canvas.height}%`;
    button.style.width = `${100 * size / canvas.width}%`;
    button.style.height = `${100 * size / canvas.height}%`;
  }
  field["move-help"].hidden = !points.length;
  refreshElementControls(points);
}

function pointerToDesign(event) {
  const canvas = field["preview-canvas"];
  const rect = canvas.getBoundingClientRect();
  const { x, y, fit, inverse } = placementView;
  return inverse.transformPoint({
    x: ((event.clientX - rect.left) * canvas.width / rect.width - x) / fit,
    y: ((event.clientY - rect.top) * canvas.height / rect.height - y) / fit,
  });
}

function moveSticker(id, size, x, y) {
  const inset = size / 2 + 5;
  state.positions[id] = {
    ...state.positions[id],
    x: Math.round(Math.min(1000 - inset, Math.max(inset, x))),
    y: Math.round(Math.min(540 - inset, Math.max(inset, y))),
  };
  const selected = state.variants[state.selected];
  selected.exportArt = null;
  cancelAnimationFrame(placementFrame);
  placementFrame = requestAnimationFrame(() => paintMainPreview(selected));
}

function savePlacement() {
  cancelAnimationFrame(placementFrame);
  save();
  const focused = document.activeElement?.dataset?.id;
  generate(false, true, state.input);
  if (focused) {
    [...field["sticker-handles"].children].find(button => button.dataset.id === focused)?.focus();
  }
}

field["sticker-handles"].addEventListener("pointerdown", event => {
  const button = event.target.closest(".sticker-handle");
  if (!button || !event.isPrimary || event.button !== 0) return;
  const point = placementView.points.find(point => point.id === button.dataset.id);
  selectElement(point.id);
  const cursor = pointerToDesign(event);
  stickerDrag = { ...point, pointerId: event.pointerId, dx: point.x - cursor.x, dy: point.y - cursor.y };
  button.setPointerCapture(event.pointerId);
});
field["sticker-handles"].addEventListener("pointermove", event => {
  if (stickerDrag?.pointerId !== event.pointerId) return;
  const cursor = pointerToDesign(event);
  moveSticker(stickerDrag.id, stickerDrag.size, cursor.x + stickerDrag.dx, cursor.y + stickerDrag.dy);
});
for (const name of ["pointerup", "pointercancel"]) {
  field["sticker-handles"].addEventListener(name, event => {
    if (stickerDrag?.pointerId !== event.pointerId) return;
    stickerDrag = null;
    savePlacement();
  });
}
field["sticker-handles"].addEventListener("keydown", event => {
  const offsets = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  const offset = offsets[event.key];
  if (!offset || !event.target.dataset.id) return;
  event.preventDefault();
  const point = placementView.points.find(point => point.id === event.target.dataset.id);
  selectElement(point.id);
  const step = event.shiftKey ? 36 : 10;
  moveSticker(point.id, point.size, point.x + step * offset[0], point.y + step * offset[1]);
  savePlacement();
});

let activeElementId = null;
function refreshElementControls(points) {
  const select = field["active-element"];
  field["element-controls"].hidden = points.length === 0;
  if (!points.length) {
    activeElementId = null;
    return;
  }
  if (!points.some(point => point.id === activeElementId)) activeElementId = points[0].id;
  if ([...select.options].map(option => option.value).join() !== points.map(point => point.id).join()) {
    select.replaceChildren(...points.map(({ id }) => new Option(stickerCatalog.find(item => item.id === id).name, id)));
  }
  const { scale = 100, angle = 0 } = state.positions[activeElementId] ?? {};
  select.value = activeElementId;
  field["element-size"].value = String(scale);
  field["element-angle"].value = String(angle);
  field["element-size-value"].value = `${scale}%`;
  field["element-angle-value"].value = `${angle}°`;
  for (const button of field["sticker-handles"].children) {
    button.classList.toggle("is-active", button.dataset.id === activeElementId);
  }
}

function selectElement(id) {
  activeElementId = id;
  refreshElementControls(placementView.points);
}

field["active-element"].addEventListener("change", event => selectElement(event.target.value));
field["sticker-handles"].addEventListener("focusin", event => {
  if (event.target.dataset.id) selectElement(event.target.dataset.id);
});
for (const [id, property] of [["element-size", "scale"], ["element-angle", "angle"]]) {
  field[id].addEventListener("input", event => {
    if (!activeElementId) return;
    state.positions[activeElementId] = { ...state.positions[activeElementId], [property]: Number(event.target.value) };
    const selected = state.variants[state.selected];
    selected.exportArt = null;
    paintMainPreview(selected);
  });
  field[id].addEventListener("change", savePlacement);
}

function registerLocalImage({ id, name }, image) {
  stickerCatalog.push({ id, name });
  stickers.set(id, image);
}

async function restoreUploads() {
  const records = await readLocalImages();
  await Promise.allSettled(records.map(async record => registerLocalImage(record, await decodeLocalImage(record.blob))));
}

let importQueue = Promise.resolve();
function importImages(files) {
  const sources = [...files].filter(file => /^image\/(png|jpeg|webp|gif|avif|bmp|heic|heif)$/i.test(file.type));
  if (!sources.length || !state.ready) return;
  importQueue = importQueue.then(async () => {
    field.status.textContent = "Cargando imágenes…";
    const results = await Promise.allSettled(sources.map(prepareLocalImage));
    const loaded = results.filter(result => result.status === "fulfilled").map(result => result.value);
    if (!loaded.length) {
      field.status.textContent = "No se pudo abrir la imagen. Prueba con PNG, JPG o WebP.";
      return;
    }
    let savedLocally = true;
    try {
      await saveLocalImages(loaded.map(({ record }) => record));
    } catch {
      savedLocally = false;
    }
    for (const { record, art } of loaded) registerLocalImage(record, art);
    activeElementId = loaded[0].record.id;
    document.getElementById("sticker-picker").open = true;
    const previouslySelected = state.stickers ?? [];
    const added = loaded.slice(0, maxStickers - previouslySelected.length).map(({ record }) => record.id);
    renderStickerPicker();
    setStickers([...previouslySelected, ...added]);
    const count = loaded.length;
    const feedback = count === 1 ? "1 imagen cargada." : `${count} imágenes cargadas.`;
    const extra = added.length < count ? " Quita un elemento para agregar las restantes desde la galería." : "";
    const temporary = savedLocally ? "" : " El navegador solo pudo mantenerlas en esta sesión.";
    const skipped = loaded.length < sources.length ? " Algunas imágenes eran incompatibles." : "";
    field.status.textContent = feedback + extra + skipped + temporary;
  });
}

field["upload-button"].addEventListener("click", () => field["upload-files"].click());
field["upload-files"].addEventListener("change", event => {
  importImages(event.target.files);
  event.target.value = "";
});
document.addEventListener("paste", event => {
  const files = [...(event.clipboardData?.files ?? [])].filter(file => file.type.startsWith("image/"));
  if (!files.length) return;
  event.preventDefault();
  importImages(files);
});
for (const type of ["dragenter", "dragover", "dragleave", "drop"]) {
  field.stage.addEventListener(type, event => {
    if (![...(event.dataTransfer?.types ?? [])].includes("Files")) return;
    event.preventDefault();
    field.stage.classList.toggle("drag-over", type === "dragenter" || type === "dragover");
    if (type === "drop") importImages(event.dataTransfer.files);
  });
}

function currentInput() {
  const draft = readDraft();
  const clean = text => {
    const lines = text.trim().split(/\r?\n/).map(line => line.trim().replace(/\s+/g, " ")).filter(Boolean);
    if (state.mode === "price") return lines.join(" ");
    return [...lines.slice(0, 2), lines.slice(2).join(" ")].filter(Boolean).join("\n");
  };
  return {
    mode: state.mode,
    primary: clean(draft.primary), secondary: clean(draft.secondary ?? ""), caption: clean(draft.caption ?? ""),
    palette: state.palette, stickers: state.stickers, positions: state.positions,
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
  paintMainPreview(selected, true);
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

function updateStickerPicker(message = "") {
  const selected = state.stickers;
  field["sticker-count"].textContent = selected === null ? "Auto" : String(selected.length);
  field["stickers-auto"].setAttribute("aria-pressed", String(selected === null));
  field["stickers-none"].setAttribute("aria-pressed", String(selected?.length === 0));
  field["sticker-help"].textContent = message || `Elige hasta ${maxStickers} elementos.`;
  for (const button of field["sticker-list"].children) {
    button.setAttribute("aria-pressed", String(selected?.includes(button.dataset.sticker) ?? false));
  }
}

function setStickers(selected) {
  state.stickers = selected;
  updateStickerPicker();
  field.status.textContent = "";
  save();
  if (currentInput().primary) generate(false, true);
}

function renderStickerPicker() {
  field["sticker-list"].replaceChildren();
  for (const { id, name } of stickerCatalog) {
    const image = stickers.get(id);
    if (!image) continue;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "sticker-tile";
    button.dataset.sticker = id;
    button.setAttribute("aria-label", name);
    const thumb = document.createElement("canvas");
    thumb.width = 112;
    thumb.height = 96;
    thumb.setAttribute("aria-hidden", "true");
    const label = document.createElement("span");
    label.textContent = name;
    paintPreview(thumb, image, 5);
    button.append(thumb, label);
    button.addEventListener("click", () => {
      const selected = state.stickers ?? [];
      if (selected.includes(id)) {
        setStickers(selected.filter(item => item !== id));
      } else if (selected.length < maxStickers) {
        setStickers([...selected, id]);
      } else {
        const message = `Ya elegiste ${maxStickers} elementos. Quita uno para agregar otro.`;
        updateStickerPicker(message);
        field.status.textContent = message;
      }
    });
    field["sticker-list"].append(button);
  }
  updateStickerPicker();
  field["stickers-auto"].onclick = () => setStickers(null);
  field["stickers-none"].onclick = () => setStickers([]);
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
      field["sticker-handles"].replaceChildren();
      field["move-help"].hidden = true;
      field["element-controls"].hidden = true;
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
  const wordGap = Number(field["word-gap"].value);
  const tracking = Number(field.tracking.value);
  const leading = Number(field.leading.value) / 100;
  field["tracking-value"].value = String(tracking);
  field["leading-value"].value = `${field.leading.value}%`;
  const lineGap = state.mode === "title" ? Number(field["line-gap"].value) * .55 : 0;
  const outlineWidth = Number(field["outline-width"].value);
  const mode = field["outline-mode"].value;
  const colors = palettes[state.palette];
  const outlineColor = { dark: colors.ink, light: colors.cream, custom: field["outline-color"].value }[mode];
  field["word-gap-value"].value = String(wordGap);
  field["line-gap-value"].value = field["line-gap"].value;
  field["outline-width-value"].value = outlineWidth < 0 ? "Del estilo" : String(outlineWidth);
  field["outline-color"].hidden = mode !== "custom";
  return { tilt, supportTilt, curve, wordGap, tracking, leading, lineGap, outlineWidth, outlineColor };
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
    paintMainPreview(selected, true);
  });
}

function commitAdjustment() {
  const adjustments = readAdjustments();
  cancelAnimationFrame(adjustmentFrame);
  if (state.input && state.variants.length) generate(false, true, { ...state.input, ...adjustments });
  save();
}

for (const control of [field.tilt, field["support-tilt"], field.curve, field["word-gap"], field["line-gap"], field.tracking, field.leading, field["outline-width"], field["outline-color"], field["outline-mode"]]) {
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

for (const id of spacingControls) {
  if (Number.isFinite(Number(saved.spacing?.[id]))) field[id].value = saved.spacing[id];
}
syncMode();
renderPalettes();
field.generate.disabled = true;
field.more.disabled = true;
Promise.allSettled([
  ...[ "100px Ronda", "100px Anton", "700 100px Caveat", "700 100px DynaPuff",
    "600 100px DynaPuff", "100px Bebas", "800 100px Playfair", "700 100px Dancing", "400 100px DM Sans", "500 100px DM Sans", "600 100px DM Sans",
    "900 100px Outfit", "800 100px Outfit", "750 100px Outfit", "700 100px Outfit",
    "100px Kalam", "100px Satisfy", "100px Sacramento", "750 100px Fraunces",
  ].map(face => document.fonts.load(face)),
  restoreUploads(),
  ...stickerCatalog.map(async ({ id, file, whiteFloor }) => {
    const image = new Image();
    image.src = `./assets/stickers/${file}`;
    await image.decode();
    stickers.set(id, whiteFloor === undefined ? image : prepareSticker(image, whiteFloor));
  }),
]).then(() => {
  state.ready = true;
  if (state.stickers) state.stickers = state.stickers.filter(id => stickers.has(id));
  renderStickerPicker();
  field.generate.disabled = false;
  field.more.disabled = false;
  if (currentInput().primary) generate(false);
  else {
    field["variant-name"].textContent = "Sin diseño";
    field.dimensions.textContent = "";
  }
});
