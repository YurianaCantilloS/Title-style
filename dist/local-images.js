"use strict";

const localImageDatabase = new Promise((resolve, reject) => {
  const request = indexedDB.open("title-style-local-images", 1);
  request.onupgradeneeded = () => request.result.createObjectStore("images", { keyPath: "id" });
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
});
localImageDatabase.catch(() => {});

async function readLocalImages() {
  const database = await localImageDatabase;
  return new Promise((resolve, reject) => {
    const request = database.transaction("images").objectStore("images").getAll();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function saveLocalImages(images) {
  const database = await localImageDatabase;
  return new Promise((resolve, reject) => {
    const transaction = database.transaction("images", "readwrite");
    for (const image of images) transaction.objectStore("images").put(image);
    transaction.oncomplete = resolve;
    transaction.onabort = () => reject(transaction.error);
    transaction.onerror = () => reject(transaction.error);
  });
}

async function decodeLocalImage(blob) {
  const url = URL.createObjectURL(blob);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    return image;
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function prepareLocalImage(file) {
  const image = await decodeLocalImage(file);
  const canvas = document.createElement("canvas");
  const scale = Math.min(1, 1200 / Math.max(image.naturalWidth, image.naturalHeight));
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("No se pudo convertir la imagen.");
  return {
    record: { id: `local-${crypto.randomUUID()}`, name: file.name?.replace(/\.[^.]+$/, "") || "Imagen pegada", blob },
    art: canvas,
  };
}
