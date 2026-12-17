import { useEffect, type ComponentProps } from "react";
import { motion, type HTMLMotionProps } from "motion/react";
import { isVideoSrc, localMediaSrc, srcSetFor } from "@/components/kit/mediaSrc";
import { getImageVariant, handleImageError } from "@/utils/imageUtils";
import { queueEarlyImages } from "@/components/kit/earlyImages";
import "@/components/kit/videoPlayback";

const IMAGE_ONLY = ["alt", "onLoad", "onError", "srcSet", "sizes", "loading", "decoding", "fetchPriority"];

const toVideo = (props: { alt?: string; onLoad?: unknown }) => {
  const rest: Record<string, unknown> = { ...props };
  for (const key of IMAGE_ONLY) delete rest[key];
  return { ...rest, "aria-label": props.alt || undefined, onLoadedData: props.onLoad, autoPlay: true, muted: true, loop: true, playsInline: true };
};

const withSrcSet = <P extends { src?: string; srcSet?: string; sizes?: string; onError?: (e: React.SyntheticEvent<HTMLImageElement>) => void }>(props: P): P => {
  let src = props.src;
  if (src && !isVideoSrc(src) && !src.includes("wsrv.nl")) {
    src = getImageVariant(src, 800, "webp");
  }
  const srcSet = props.srcSet || srcSetFor(src);
  const sizes = props.sizes ?? "(max-width: 639px) calc(100vw - 2rem), (max-width: 1023px) calc((min(100vw, 1200px) - 3rem) / 2), (max-width: 1279px) calc((min(100vw, 1200px) - 4rem) / 3), 550px";
  const handleErr = (e: React.SyntheticEvent<HTMLImageElement>) => {
    props.onError?.(e);
    handleImageError(e);
  };
  return srcSet ? { ...props, src, srcSet, sizes, onError: handleErr } : { ...props, src, onError: handleErr };
};

export default function Media(original: ComponentProps<"img">) {
  useEffect(queueEarlyImages, []);
  let src = original.src;
  if (src && !isVideoSrc(src) && !src.includes("wsrv.nl")) {
    src = getImageVariant(src, 800, "webp");
  }
  const props = { loading: "lazy" as const, decoding: "async" as const, ...original, src: localMediaSrc(src) };
  if (!isVideoSrc(props.src)) return <img data-webild-media="" {...withSrcSet(props)} />;
  return <video data-webild-media="" {...(toVideo(props) as ComponentProps<"video">)} />;
}

export function MotionMedia(original: HTMLMotionProps<"img">) {
  useEffect(queueEarlyImages, []);
  let src = original.src;
  if (src && !isVideoSrc(src) && !src.includes("wsrv.nl")) {
    src = getImageVariant(src, 800, "webp");
  }
  const props = { loading: "lazy" as const, decoding: "async" as const, ...original, src: localMediaSrc(src) };
  if (!isVideoSrc(props.src)) return <motion.img data-webild-media="" {...withSrcSet(props)} />;
  return <motion.video data-webild-media="" {...(toVideo(props) as HTMLMotionProps<"video">)} />;
}
