"use client";

/**
 * Client-side image optimisation.
 *
 * Every picture uploaded from the admin is resized and re-encoded in the
 * browser before a single byte leaves the device. A 4 MB photo straight out of
 * a phone camera becomes a ~200 KB WebP that is still sharp on a retina
 * screen — which keeps the site fast, keeps the media bucket small and makes
 * the upload itself far quicker on a mobile connection.
 *
 * Nothing is ever made worse: if re-encoding does not produce a smaller file,
 * the original is uploaded untouched. SVGs, GIFs (they may be animated), icons
 * and anything the browser cannot decode are passed through as they are.
 */

export type OptimiseOptions = {
  /** Longest edge in pixels. Larger pictures are scaled down to this. */
  maxEdge?: number;
  /** JPEG/WebP quality, 0…1. */
  quality?: number;
  /** Pictures below this many bytes are left completely alone. */
  minBytes?: number;
};

export type OptimiseResult = {
  file: File;
  originalBytes: number;
  optimisedBytes: number;
  /** True when the file that will be uploaded is the new, smaller one. */
  optimised: boolean;
  width: number;
  height: number;
};

const DEFAULTS: Required<OptimiseOptions> = {
  maxEdge: 2000,
  quality: 0.82,
  minBytes: 180 * 1024,
};

/** Formats the browser can safely re-encode. Everything else is left alone. */
const COMPRESSIBLE = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp", "image/bmp", "image/heic", "image/heif"]);

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 KB";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Can this file be optimised in the browser? */
export function canOptimise(file: File): boolean {
  const type = (file.type || "").toLowerCase();
  if (!type.startsWith("image/")) return false;
  if (type === "image/svg+xml" || type === "image/gif") return false;
  if (file.name.toLowerCase().endsWith(".svg") || file.name.toLowerCase().endsWith(".gif")) return false;
  // An unknown/empty type from the OS — trust the extension instead.
  if (!type) return /\.(jpe?g|png|webp|bmp|heic|heif)$/i.test(file.name);
  return COMPRESSIBLE.has(type);
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("This picture could not be read."));
    };
    image.src = url;
  });
}

function toBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), type, quality));
}

/** WebP keeps transparency and is far smaller; fall back to JPEG where unsupported. */
function supportsWebp(): boolean {
  try {
    const canvas = document.createElement("canvas");
    canvas.width = 1;
    canvas.height = 1;
    return canvas.toDataURL("image/webp").startsWith("data:image/webp");
  } catch {
    return false;
  }
}

/**
 * Resize and compress one picture. Never throws and never returns something
 * bigger than it was given — on any failure the original file comes back.
 */
export async function optimiseImage(file: File, options: OptimiseOptions = {}): Promise<OptimiseResult> {
  const settings = { ...DEFAULTS, ...options };
  const untouched: OptimiseResult = {
    file,
    originalBytes: file.size,
    optimisedBytes: file.size,
    optimised: false,
    width: 0,
    height: 0,
  };

  if (typeof window === "undefined" || !canOptimise(file)) return untouched;

  try {
    const image = await loadImage(file);
    const width = image.naturalWidth;
    const height = image.naturalHeight;
    if (!width || !height) return untouched;

    const longest = Math.max(width, height);
    const scale = longest > settings.maxEdge ? settings.maxEdge / longest : 1;
    const targetWidth = Math.max(1, Math.round(width * scale));
    const targetHeight = Math.max(1, Math.round(height * scale));

    // Already small enough and not oversized — nothing to gain.
    if (scale === 1 && file.size <= settings.minBytes) {
      return { ...untouched, width, height };
    }

    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const context = canvas.getContext("2d");
    if (!context) return { ...untouched, width, height };
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    context.drawImage(image, 0, 0, targetWidth, targetHeight);

    const webp = supportsWebp();
    const type = webp ? "image/webp" : "image/jpeg";
    let blob = await toBlob(canvas, type, settings.quality);
    if (!blob) blob = await toBlob(canvas, "image/jpeg", settings.quality);
    if (!blob) return { ...untouched, width, height };

    // Re-encoding a small PNG screenshot can grow it — keep the original then.
    if (blob.size >= file.size && scale === 1) return { ...untouched, width, height };
    if (blob.size >= file.size) {
      // It was resized, which still matters, so keep it only if it also shrank.
      return { ...untouched, width, height };
    }

    const extension = blob.type === "image/webp" ? ".webp" : ".jpg";
    const baseName = file.name.replace(/\.[^.]+$/, "") || "image";
    const optimisedFile = new File([blob], `${baseName}${extension}`, {
      type: blob.type,
      lastModified: Date.now(),
    });

    return {
      file: optimisedFile,
      originalBytes: file.size,
      optimisedBytes: optimisedFile.size,
      optimised: true,
      width: targetWidth,
      height: targetHeight,
    };
  } catch {
    return untouched;
  }
}

/** Optimise a whole selection, one picture after another. */
export async function optimiseImages(files: FileList | File[], options: OptimiseOptions = {}): Promise<OptimiseResult[]> {
  const results: OptimiseResult[] = [];
  for (const file of Array.from(files)) {
    // Sequential on purpose: decoding many large photos at once can crash a phone.
    results.push(await optimiseImage(file, options));
  }
  return results;
}

export type UploadSummary = {
  files: File[];
  originalBytes: number;
  optimisedBytes: number;
  savedBytes: number;
  count: number;
};

export async function prepareUploads(files: FileList | File[], options: OptimiseOptions = {}): Promise<UploadSummary> {
  const results = await optimiseImages(files, options);
  const originalBytes = results.reduce((sum, r) => sum + r.originalBytes, 0);
  const optimisedBytes = results.reduce((sum, r) => sum + r.optimisedBytes, 0);
  return {
    files: results.map((r) => r.file),
    originalBytes,
    optimisedBytes,
    savedBytes: Math.max(0, originalBytes - optimisedBytes),
    count: results.length,
  };
}

let cachedOptions: OptimiseOptions | null = null;

/**
 * The limits configured in Settings → Performance → Image uploads. Fetched once
 * per page load; if the request fails the built-in defaults are used.
 */
export async function loadOptimiseOptions(): Promise<OptimiseOptions> {
  if (cachedOptions) return cachedOptions;
  try {
    const response = await fetch("/api/admin/upload-settings", { cache: "no-store" });
    if (!response.ok) throw new Error("unavailable");
    const data = (await response.json()) as { enabled?: boolean; maxEdge?: number; quality?: number; minBytes?: number };
    cachedOptions =
      data.enabled === false
        ? { maxEdge: 100000, quality: 1, minBytes: Number.MAX_SAFE_INTEGER }
        : { maxEdge: Number(data.maxEdge) || DEFAULTS.maxEdge, quality: Number(data.quality) || DEFAULTS.quality, minBytes: Number(data.minBytes) || 0 };
  } catch {
    cachedOptions = { ...DEFAULTS };
  }
  return cachedOptions;
}

/** "2.4 MB → 310 KB (87% smaller)" — shown right after an upload. */
export function describeSaving(summary: UploadSummary): string {
  if (summary.savedBytes <= 0) return `${formatBytes(summary.optimisedBytes)} uploaded.`;
  const percent = Math.round((summary.savedBytes / summary.originalBytes) * 100);
  return `${formatBytes(summary.originalBytes)} → ${formatBytes(summary.optimisedBytes)} (${percent}% smaller).`;
}
