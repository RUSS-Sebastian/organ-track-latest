const DEFAULT_MAX_DIMENSION = 256;
const JPEG_QUALITY = 0.85;
const MAX_PNG_BYTES = 220_000;

function canvasToBlob(canvas, type, quality) {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), type, quality);
  });
}

function loadImageElement(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(objectUrl);
      reject(err);
    };
    img.src = objectUrl;
  });
}

/**
 * Downscales and compresses an image File on the client before upload so large
 * phone photos fit comfortably under server limits and upload fast on slow Wi-Fi.
 * Falls back to the original File if the browser cannot decode/canvas-encode it.
 */
export async function resizeAvatarFile(file, maxDimension = DEFAULT_MAX_DIMENSION) {
  if (!file || typeof document === "undefined" || typeof URL === "undefined") {
    return file;
  }

  try {
    const img = await loadImageElement(file);
    const srcW = img.naturalWidth || img.width;
    const srcH = img.naturalHeight || img.height;
    if (!srcW || !srcH) return file;

    const scale = Math.min(maxDimension / srcW, maxDimension / srcH, 1);
    const dstW = Math.max(1, Math.round(srcW * scale));
    const dstH = Math.max(1, Math.round(srcH * scale));

    const canvas = document.createElement("canvas");
    canvas.width = dstW;
    canvas.height = dstH;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;

    const keepPng = file.type === "image/png";
    if (!keepPng) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, dstW, dstH);
    }
    ctx.drawImage(img, 0, 0, dstW, dstH);

    if (keepPng) {
      const pngBlob = await canvasToBlob(canvas, "image/png");
      if (pngBlob && pngBlob.size <= MAX_PNG_BYTES) {
        return new File([pngBlob], "avatar.png", { type: "image/png" });
      }
      ctx.globalCompositeOperation = "destination-over";
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, dstW, dstH);
      ctx.globalCompositeOperation = "source-over";
    }

    const jpegBlob = await canvasToBlob(canvas, "image/jpeg", JPEG_QUALITY);
    if (!jpegBlob) return file;

    return new File([jpegBlob], "avatar.jpg", { type: "image/jpeg" });
  } catch {
    return file;
  }
}
