export const isVideoSrc = (src?: string | null) => !!src && /\.(?:mp4|webm|mov|m4v|ogv|ogg)(?:$|[?#&])/i.test(src.trim());

const TEMPLATES_BUCKET = "https://storage.googleapis.com/webild/default/templates/";

export const localMediaSrc = <T extends string | undefined | null>(src: T): T =>
  import.meta.env.VITE_KITS_LOCAL_MODELS === "1" && src?.startsWith(TEMPLATES_BUCKET) && /^[^/]+\/(?:[^/]+-(?:1600|800|poster)\.(?:webp|mp4|svg|m4a)|[^/]+\.glb|(?:person-(?:diffuse|depth|alpha|normal)|noise|circuit-spa)\.webp|helmet-mask\.png|[^/]+\.hdr)$|^prebiotic-soda\/[\w./-]+\.(?:glb|ktx2|webm|webp|png|jpg|otf|woff2?)$|^private-jets\/[\w.-]+\.(?:webp|jpg|mp4)$/.test(src.slice(TEMPLATES_BUCKET.length)) ?(`/kits-work/_media/templates/${src.slice(TEMPLATES_BUCKET.length)}` as T) : src;

export const srcSetFor = (src?: string | null) => {
  if (!src) return undefined;
  const match = src.trim().match(/^(.+?)(?:-(?:400|800|1600))?\.(?:jpg|jpeg|webp|png)(\?.*)?$/i);
  if (match) {
    const base = match[1];
    const query = match[2] || "";
    return `${base}-400.webp${query} 400w, ${base}-800.webp${query} 800w, ${base}-1600.webp${query} 1600w`;
  }
  return undefined;
};
