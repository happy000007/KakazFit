import type { Area, OutputFormat } from '../types';

export const ACCEPTED_MIME = ['image/jpeg', 'image/png'];
const MAX_FILE_BYTES = 25 * 1024 * 1024;

export function validateFile(file: File): string | null {
  const okType = file.type
    ? ACCEPTED_MIME.includes(file.type)
    : /\.(jpe?g|png)$/i.test(file.name);
  if (!okType) return 'Only JPG, JPEG and PNG files are supported.';
  if (file.size <= 0) return 'That file is empty. Please choose a valid JPG or PNG image.';
  if (file.size > MAX_FILE_BYTES)
    return 'That file is larger than 25 MB. Please choose a smaller image.';
  return null;
}

export function readFileAsDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read the file.'));
    reader.readAsDataURL(file);
  });
}

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () =>
      reject(new Error('Could not decode the image. The file may be corrupted.'));
    img.src = src;
  });
}

export function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: string,
  quality?: number,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) =>
        blob ? resolve(blob) : reject(new Error('The browser could not encode the image.')),
      type,
      quality,
    );
  });
}

/** Bounding box of an image after rotation — used to recalculate the crop correctly. */
export function rotatedBoundingBox(width: number, height: number, rotationDeg: number) {
  const normalized = ((rotationDeg % 360) + 360) % 360;
  if (normalized === 0 || normalized === 180) {
    return { width, height };
  }
  if (normalized === 90 || normalized === 270) {
    return { width: height, height: width };
  }
  const rad = (rotationDeg * Math.PI) / 180;
  const sin = Math.abs(Math.sin(rad));
  const cos = Math.abs(Math.cos(rad));
  return { width: width * cos + height * sin, height: width * sin + height * cos };
}

/**
 * Extract the crop rectangle from the source image, honouring rotation.
 * Pixel coordinates arrive from the cropper already recalculated for rotation.
 */
export async function getCroppedCanvas(
  imageSrc: string,
  pixelCrop: Area,
  rotationDeg = 0,
): Promise<HTMLCanvasElement> {
  const image = await loadImage(imageSrc);
  const imgWidth = image.naturalWidth || image.width;
  const imgHeight = image.naturalHeight || image.height;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D is not supported in this browser.');

  const box = rotatedBoundingBox(imgWidth, imgHeight, rotationDeg);
  // Avoid +1px canvas inflation from floating-point trig epsilon at non-right angles.
  canvas.width = Math.max(1, Math.ceil(box.width - 1e-9));
  canvas.height = Math.max(1, Math.ceil(box.height - 1e-9));

  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate((rotationDeg * Math.PI) / 180);
  ctx.translate(-imgWidth / 2, -imgHeight / 2);
  ctx.drawImage(image, 0, 0);

  // Clamp the crop rectangle inside the rotated canvas.
  const sx = Math.max(0, Math.min(pixelCrop.x, canvas.width - 1));
  const sy = Math.max(0, Math.min(pixelCrop.y, canvas.height - 1));
  const sw = Math.max(1, Math.min(pixelCrop.width, canvas.width - sx));
  const sh = Math.max(1, Math.min(pixelCrop.height, canvas.height - sy));

  const out = document.createElement('canvas');
  out.width = Math.round(sw);
  out.height = Math.round(sh);
  const outCtx = out.getContext('2d');
  if (!outCtx) throw new Error('Canvas 2D is not supported in this browser.');
  outCtx.drawImage(canvas, sx, sy, sw, sh, 0, 0, out.width, out.height);
  return out;
}

/**
 * Resize to EXACT pixel dimensions without stretching.
 * The output canvas is created at exactly width×height; the crop is scaled
 * into it (step-wise downscaling for quality). The ratio of the crop box is
 * already locked to width/height, so no distortion can occur.
 */
export function resizeToExact(
  source: HTMLCanvasElement,
  width: number,
  height: number,
  fillWhite = true,
): HTMLCanvasElement {
  let current = source;
  while (current.width >= width * 2 && current.height >= height * 2) {
    const half = document.createElement('canvas');
    half.width = Math.max(width, Math.floor(current.width / 2));
    half.height = Math.max(height, Math.floor(current.height / 2));
    const ctx = half.getContext('2d');
    if (!ctx) break;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(current, 0, 0, half.width, half.height);
    current = half;
  }

  const out = document.createElement('canvas');
  out.width = width; // exact output width
  out.height = height; // exact output height
  const ctx = out.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D is not supported in this browser.');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  if (fillWhite) {
    // white background for JPEG (which has no alpha channel)
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
  }
  ctx.drawImage(current, 0, 0, width, height);
  return out;
}

export interface CompressOutcome {
  blob: Blob;
  quality?: number;
  warning?: string;
}

/**
 * JPEG compression via binary search for the highest quality that fits
 * under maxKB. PNG is lossless and exported as-is.
 */
export async function compressToRange(
  canvas: HTMLCanvasElement,
  format: OutputFormat,
  minKB: number,
  maxKB: number,
): Promise<CompressOutcome> {
  const sizeKB = (b: Blob) => b.size / 1024;

  if (format === 'png') {
    const blob = await canvasToBlob(canvas, 'image/png');
    const kb = sizeKB(blob);
    let warning: string | undefined;
    if (maxKB > 0 && kb > maxKB) {
      warning = `PNG output is ${kb.toFixed(1)} KB, above the ${maxKB} KB maximum. PNG is lossless — switch to JPEG in Custom Settings to hit a size target.`;
    } else if (minKB > 0 && kb < minKB) {
      warning = `PNG output is ${kb.toFixed(1)} KB, below the ${minKB} KB minimum. Smaller than required is usually accepted by portals.`;
    }
    return { blob, warning };
  }

  // JPEG: check upper bound at maximum quality first.
  const maxQBlob = await canvasToBlob(canvas, 'image/jpeg', 1);
  if (maxKB <= 0 || sizeKB(maxQBlob) <= maxKB) {
    const kb = sizeKB(maxQBlob);
    const warning =
      minKB > 0 && kb < minKB
        ? `Best-quality JPEG is ${kb.toFixed(1)} KB, below the ${minKB} KB minimum. Smaller than required is usually accepted.`
        : undefined;
    return { blob: maxQBlob, quality: 1, warning };
  }

  const MIN_Q = 0.1;
  const minQBlob = await canvasToBlob(canvas, 'image/jpeg', MIN_Q);
  if (sizeKB(minQBlob) > maxKB) {
    return {
      blob: minQBlob,
      quality: MIN_Q,
      warning: `Even at the lowest quality the JPEG is ${sizeKB(minQBlob).toFixed(1)} KB, above the ${maxKB} KB maximum. Lower the maximum in Custom Settings, or use this file if the portal accepts it.`,
    };
  }

  // Binary search: highest quality whose actual encoded size <= maxKB.
  let lo = MIN_Q;
  let hi = 1;
  let bestBlob = minQBlob;
  let bestQ = MIN_Q;
  for (let i = 0; i < 8; i += 1) {
    const mid = (lo + hi) / 2;
    const blob = await canvasToBlob(canvas, 'image/jpeg', mid);
    if (sizeKB(blob) <= maxKB) {
      bestBlob = blob;
      bestQ = mid;
      lo = mid;
    } else {
      hi = mid;
    }
  }
  const kb = sizeKB(bestBlob);
  const warning =
    minKB > 0 && kb < minKB
      ? `JPEG is ${kb.toFixed(1)} KB, below the ${minKB} KB minimum while staying under the ${maxKB} KB maximum. Smaller than required is usually accepted.`
      : undefined;
  return { blob: bestBlob, quality: bestQ, warning };
}

export function extensionFor(format: OutputFormat): string {
  return format === 'png' ? 'png' : 'jpg';
}
