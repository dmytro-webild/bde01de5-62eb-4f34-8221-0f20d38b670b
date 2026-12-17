/**
 * Image optimization utilities for responsive image sizing and variants.
 */

export type ImageWidth = 400 | 800 | 1600;
export type ImageFormat = "webp" | "jpg";

/**
 * Returns an optimized variant URL for a given image.
 * If the image is stored on Google Cloud Storage or similar CDN, converts the file path extension.
 * e.g., uploaded-1234.jpg -> uploaded-1234-400.webp
 */
export function getImageVariant(src: string | undefined | null, width: ImageWidth = 800, format: ImageFormat = "webp"): string {
  if (!src) return "";
  const trimmed = src.trim();

  // Match uploaded image file patterns like .../uploaded-1797456927102-w52y5fpy.jpg or -800.webp
  const match = trimmed.match(/^(.+?)(?:-(?:400|800|1600))?\.(?:jpg|jpeg|webp|png)(\?.*)?$/i);
  if (match) {
    const base = match[1];
    const query = match[2] || "";
    return `${base}-${width}.${format}${query}`;
  }

  // Fallback for other URLs
  if (trimmed.includes("?")) {
    return `${trimmed}&w=${width}&fmt=${format}`;
  }
  return `${trimmed}?w=${width}&fmt=${format}`;
}

/**
 * Returns a srcset attribute string with 400w, 800w, and 1600w WebP variants.
 */
export function getImageSrcSet(src: string | undefined | null, format: ImageFormat = "webp"): string | undefined {
  if (!src) return undefined;
  return `${getImageVariant(src, 400, format)} 400w, ${getImageVariant(src, 800, format)} 800w, ${getImageVariant(src, 1600, format)} 1600w`;
}

/**
 * Returns props for responsive image elements.
 */
export function getOptimizedImageProps(
  src: string | undefined | null,
  options: {
    size?: "thumb" | "medium" | "full";
    sizes?: string;
    loading?: "lazy" | "eager";
  } = {}
) {
  const { size = "medium", sizes = "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw", loading = "lazy" } = options;

  const defaultWidth: ImageWidth = size === "thumb" ? 400 : size === "full" ? 1600 : 800;

  return {
    src: getImageVariant(src, defaultWidth, "webp"),
    srcSet: getImageSrcSet(src, "webp"),
    sizes,
    loading,
    decoding: "async" as const,
  };
}
