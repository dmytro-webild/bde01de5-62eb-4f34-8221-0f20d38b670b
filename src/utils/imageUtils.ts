/**
 * Image optimization utilities for responsive image sizing and variants using wsrv.nl proxy.
 */

export type ImageWidth = 400 | 800 | 1600 | 2000;
export type ImageFormat = "webp" | "jpg" | "png";

/**
 * Extracts the original un-proxied, un-suffixed URL from any image string.
 * Handled formats:
 * - wsrv.nl proxy URLs (extracts `url` parameter)
 * - Suffix URLs like `-400.webp`, `-800.webp`, `-1600.webp`, `-2000.webp`
 * - Plain image URLs (GCS, etc.)
 */
export function getOriginalUrl(src: string | undefined | null): string {
  if (!src) return "";
  let trimmed = src.trim();

  // If already a wsrv.nl URL, extract the `url` param
  if (trimmed.includes("wsrv.nl")) {
    try {
      const parsed = new URL(trimmed);
      const origParam = parsed.searchParams.get("url");
      if (origParam) {
        trimmed = origParam.startsWith("http") ? origParam : `https://${origParam}`;
      }
    } catch {
      // ignore parse error
    }
  }

  // Restore original extension (.jpg) if previous code appended -400.webp, -800.webp, -1600.webp, -2000.webp
  trimmed = trimmed.replace(/-(?:400|800|1600|2000)\.webp(\?.*)?$/i, ".jpg$1");

  return trimmed;
}

/**
 * Returns an optimized variant URL through the wsrv.nl image proxy.
 * Pattern: https://wsrv.nl/?url=<original URL without https://>&w=<width>&output=<format>&q=80
 */
export function getImageVariant(
  src: string | undefined | null,
  width: number = 800,
  format: ImageFormat = "webp",
  quality: number = 80
): string {
  if (!src) return "";
  const rawUrl = getOriginalUrl(src);

  // Return original for local paths, data URIs, blob URIs, or SVGs
  if (
    !rawUrl ||
    rawUrl.startsWith("/") ||
    rawUrl.startsWith("data:") ||
    rawUrl.startsWith("blob:") ||
    /\.svg(\?.*)?$/i.test(rawUrl)
  ) {
    return rawUrl;
  }

  // Strip protocol prefix (https:// or http://)
  const urlWithoutProtocol = rawUrl.replace(/^https?:\/\//i, "");

  return `https://wsrv.nl/?url=${urlWithoutProtocol}&w=${width}&output=${format}&q=${quality}`;
}

/**
 * Returns a srcset attribute string with 400w, 800w, 1200w, and 1600w WebP variants.
 */
export function getImageSrcSet(
  src: string | undefined | null,
  format: ImageFormat = "webp",
  quality: number = 80
): string | undefined {
  if (!src) return undefined;
  const rawUrl = getOriginalUrl(src);
  if (
    !rawUrl ||
    rawUrl.startsWith("/") ||
    rawUrl.startsWith("data:") ||
    rawUrl.startsWith("blob:") ||
    /\.svg(\?.*)?$/i.test(rawUrl)
  ) {
    return undefined;
  }

  return `${getImageVariant(rawUrl, 400, format, quality)} 400w, ${getImageVariant(rawUrl, 800, format, quality)} 800w, ${getImageVariant(rawUrl, 1200, format, quality)} 1200w, ${getImageVariant(rawUrl, 1600, format, quality)} 1600w`;
}

/**
 * Helper to fall back to the original image URL if the image proxy fails to load.
 */
export function handleImageError(e: React.SyntheticEvent<HTMLImageElement, Event>) {
  const target = e.currentTarget;
  target.onerror = null;
  target.srcset = "";
  const original = getOriginalUrl(target.src);
  if (original && target.src !== original) {
    target.src = original;
  }
}

/**
 * Returns props for responsive image elements.
 */
export function getOptimizedImageProps(
  src: string | undefined | null,
  options: {
    size?: "thumb" | "medium" | "full" | "hero";
    sizes?: string;
    loading?: "lazy" | "eager";
  } = {}
) {
  const {
    size = "medium",
    sizes = "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw",
    loading = "lazy"
  } = options;

  const defaultWidth: ImageWidth = size === "thumb" ? 400 : size === "full" ? 1600 : size === "hero" ? 2000 : 800;

  return {
    src: getImageVariant(src, defaultWidth, "webp"),
    srcSet: getImageSrcSet(src, "webp"),
    sizes,
    loading,
    decoding: "async" as const,
    onError: handleImageError,
  };
}
