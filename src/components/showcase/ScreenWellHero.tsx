"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { FilmWaves, waveGlsl } from "@/components/kit/filmWaves";
import { frameBudget } from "@/components/kit/frameBudget";
import Subtitle3D from "@/components/ui/Subtitle3D";
import { HERO_SCREENS } from "@/data/galleryData";
import { getImageVariant, getOriginalUrl } from "@/utils/imageUtils";
import Media from "@/components/kit/Media";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

type Action = { text: string; href: string };

type ScreenWellHeroProps = {
  screens?: string[];
  title?: string;
  subtitle?: string;
  description?: string;
  label?: string;
  primaryButton?: Action;
  secondaryButton?: Action;
  length?: number;
  ariaLabel?: string;
  className?: string;
  titleClassName?: string;
};

const DEFAULT_SCREENS = HERO_SCREENS;

const RADIUS = 5;
const FILL = 0.78;
const RING_GAP = 0.42;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const range = (v: number, a: number, b: number) => clamp01((v - a) / (b - a));
const hash = (n: number) => {
  const s = Math.sin(n * 127.1) * 43758.5453;
  return s - Math.floor(s);
};

function makeRoundedMask() {
  const w = 640;
  const h = 400;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.roundRect(2, 2, w - 4, h - 4, 22);
  ctx.fill();
  return new THREE.CanvasTexture(canvas);
}

function makeCurvedScreen(width: number, height: number) {
  const geometry = new THREE.PlaneGeometry(width, height, 32, 16);
  const pos = geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const phi = pos.getX(i) / RADIUS;
    pos.setX(i, Math.sin(phi) * RADIUS);
    pos.setZ(i, RADIUS - Math.cos(phi) * RADIUS);
  }
  geometry.computeBoundingSphere();
  return geometry;
}

const ScreenWellHero = ({
  screens = DEFAULT_SCREENS,
  title = "From the front row to the middle of nowhere.",
  subtitle = "Photography by Jack Davis",
  description,
  label = "( ©2026 Jack Davis )",
  primaryButton = { text: "Gallery", href: "#gallery" },
  secondaryButton = { text: "View Print Shop", href: "#gallery" },
  length,
  ariaLabel,
  className,
  titleClassName,
}: ScreenWellHeroProps) => {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const fadeRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const [hasContextLost, setHasContextLost] = useState(false);

  useEffect(() => {
    const host = canvasHostRef.current;
    const section = sectionRef.current;
    if (!host || !section) return;

    const isPhone = window.innerWidth < 768;
    const isMobile = isPhone || ("ontouchstart" in window && window.innerWidth < 1024);
    const perRing = isPhone ? 6 : 12;
    const ringCount = isPhone ? 7 : 15;

    const slotAngle = (Math.PI * 2) / perRing;
    const panelW = RADIUS * slotAngle * FILL;
    const panelH = panelW / 1.6;
    const ringStep = panelH * (1 + RING_GAP);
    const topY = 0;
    const floorY = topY - ringCount * ringStep - 0.6;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: !isMobile, powerPreference: isMobile ? "low-power" : "high-performance" });
    } catch {
      setHasContextLost(true);
      return;
    }
    const tone = new THREE.Color(0x0b0912);
    const bg = getComputedStyle(section).backgroundColor;
    if (bg.startsWith("rgb(")) tone.setStyle(bg);

    const budget = frameBudget();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(tone, 1);
    host.appendChild(renderer.domElement);
    renderer.domElement.style.cssText = "width:100%;height:100%;display:block";

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(tone, isPhone ? 5 : 3, isPhone ? 40 : 26);
    const camera = new THREE.PerspectiveCamera(62, 1, 0.05, 80);

    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(RADIUS + 0.05, RADIUS + 0.05, topY - floorY + 4, isMobile ? 24 : 48, 1, true),
      new THREE.MeshBasicMaterial({ color: tone, side: THREE.BackSide, depthTest: false })
    );
    shaft.position.y = (topY + floorY) / 2;
    shaft.renderOrder = 0;
    scene.add(shaft);

    const textureLoader = new THREE.TextureLoader();
    textureLoader.setCrossOrigin("anonymous");
    const videos: HTMLVideoElement[] = [];
    const baseTextures = screens.map((src) => {
      let t: THREE.Texture;
      if (/\.(mp4|webm|mov)(\?|$)/i.test(src)) {
        const video = document.createElement("video");
        video.src = src;
        video.muted = true;
        video.loop = true;
        video.playsInline = true;
        video.preload = "auto";
        video.crossOrigin = "anonymous";
        video.currentTime = Math.random() * 4;
        videos.push(video);
        t = new THREE.VideoTexture(video);
      } else {
        const optimizedSrc = getImageVariant(src, isMobile ? 600 : 800, "webp");
        t = textureLoader.load(
          optimizedSrc,
          undefined,
          undefined,
          () => {
            const orig = getOriginalUrl(src);
            if (orig && orig !== optimizedSrc) {
              textureLoader.load(orig, (fallbackTex) => {
                fallbackTex.colorSpace = THREE.SRGBColorSpace;
                t.image = fallbackTex.image;
                t.needsUpdate = true;
              });
            }
          }
        );
      }
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = renderer.capabilities.getMaxAnisotropy();
      return t;
    });
    const sharedMaterials = new Map<THREE.Texture, THREE.MeshBasicMaterial>();

    const filmWaves = new FilmWaves();
    filmWaves.setScale({ speed: 1.5, wavelength: 0.42, height: 0.08, reach: 0.22, drag: 0.009, spacing: 0.05, fullSpeed: 4.5 });
    const press = { uAspect: { value: 1 }, ...filmWaves.uniforms };
    const addWave = (material: THREE.MeshBasicMaterial) => {
      material.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, press);
        shader.vertexShader = shader.vertexShader
          .replace("#include <common>", `#include <common>\nuniform float uAspect;\n${waveGlsl}`)
          .replace(
            "#include <project_vertex>",
            `vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.0);
            vec4 flat_ = projectionMatrix * mvPosition;
            vec2 sp = flat_.xy / flat_.w * vec2(uAspect, 1.0);
            mvPosition.z += waveHeight(sp);
            vec4 clip = projectionMatrix * mvPosition;
            clip.xy += waveDrag(sp) * vec2(1.0 / uAspect, 1.0) * clip.w;
            gl_Position = clip;`
          );
      };
    };

    const geometry = makeCurvedScreen(panelW, panelH);
    const roundedMask = makeRoundedMask();
    const materials: THREE.MeshBasicMaterial[] = [];
    const rings: THREE.Group[] = [];

    const siteAt: number[][] = [];
    let seed = 7;
    const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    for (let ring = 0; ring < ringCount && baseTextures.length; ring++) {
      const row: number[] = [];
      for (let slot = 0; slot < perRing; slot++) {
        const banned = new Set<number>();
        if (slot > 0) banned.add(row[slot - 1]);
        if (slot === perRing - 1) banned.add(row[0]);
        const above = siteAt[ring - 1];
        if (above) {
          const k = ring % 2 === 1 ? [slot, slot + 1] : [slot - 1, slot];
          k.forEach((j) => banned.add(above[(j + perRing) % perRing]));
        }
        const options = baseTextures.map((_, i) => i).filter((i) => !banned.has(i));
        const pool = options.length ? options : baseTextures.map((_, i) => i);
        row.push(pool[Math.floor(rand() * pool.length)]);
      }
      siteAt.push(row);
    }

    for (let ring = 0; ring < siteAt.length; ring++) {
      const group = new THREE.Group();
      group.position.y = topY - ring * ringStep - panelH / 2;
      for (let slot = 0; slot < perRing; slot++) {
        const base = baseTextures[siteAt[ring][slot]];
        const isVideo = base instanceof THREE.VideoTexture;
        let material = isVideo ? sharedMaterials.get(base) : undefined;
        if (!material) {
          const map = isVideo ? base : base.clone();
          if (!isVideo) {
            map.repeat.set(1, 0.72);
            map.offset.set(0, 0.28 * hash(ring * 31 + slot));
          }
          material = new THREE.MeshBasicMaterial({ map, alphaMap: roundedMask, color: 0xe6e6e6, transparent: true, depthTest: false, depthWrite: false });
          addWave(material);
          materials.push(material);
          if (isVideo) sharedMaterials.set(base, material);
        }
        const mesh = new THREE.Mesh(geometry, material);
        const a = slotAngle * slot + (ring % 2) * (slotAngle / 2);
        mesh.position.set(Math.cos(a) * RADIUS, 0, Math.sin(a) * RADIUS);
        mesh.lookAt(0, 0, 0);
        mesh.renderOrder = 10;
        mesh.userData.phase = ring * 1.7 + a * 3;
        mesh.userData.still = !isVideo;
        group.add(mesh);
      }
      scene.add(group);
      rings.push(group);
    }

    const twist = rings.map((_, i) => (i % 2 === 0 ? 1 : -1) * (0.25 + (i / ringCount) * 0.35));
    let lastCopyTransform = "";
    let lastCopyOpacity = "";
    let lastFadeOpacity = "";

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const hover = new THREE.Vector2(9, 9);
    const canvasEl = renderer.domElement;

    const onPointer = (e: PointerEvent) => {
      pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
      const rect = canvasEl.getBoundingClientRect();
      hover.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    const resize = () => {
      const w = host.clientWidth;
      const h = host.clientHeight;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5) * budget.scale());
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      press.uAspect.value = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    const progressFromScroll = () => {
      const rect = section.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      return total > 0 ? clamp01(-rect.top / total) : 0;
    };

    let raf = 0;
    let last = performance.now();
    let visible = true;
    let isRunning = false;
    let lost = false;
    let lastDrawn = -1;

    const syncVideos = () => videos.forEach((v) => (visible && !document.hidden ? v.play().catch(() => {}) : v.pause()));
    const reducedMotionMedia = window.matchMedia("(prefers-reduced-motion: reduce)");

    const tick = (now: number) => {
      if (!isRunning) return;

      const rect = section.getBoundingClientRect();
      if (!visible || document.hidden || lost || rect.bottom < -50 || rect.top > window.innerHeight + 50) {
        stopLoop();
        return;
      }

      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (lastDrawn > 0 && budget.measure(now - lastDrawn)) resize();
      lastDrawn = now;

      const p = progressFromScroll();
      const reduceMotion = reducedMotionMedia.matches;

      // 1. Headline, subtitle and buttons fade and drift up in the first ~35% (p: 0 -> 0.35)
      const pCopy = range(p, 0, 0.35);
      const copyOpacity = (1 - pCopy).toFixed(3);
      const copyTranslateY = (-pCopy * 50).toFixed(1);
      const copyScale = (1 - 0.05 * pCopy).toFixed(3);
      const copyTransform = `translate3d(0, ${copyTranslateY}px, 0) scale(${copyScale})`;

      if (copyRef.current) {
        if (copyTransform !== lastCopyTransform) {
          lastCopyTransform = copyTransform;
          copyRef.current.style.transform = copyTransform;
        }
        if (copyOpacity !== lastCopyOpacity) {
          lastCopyOpacity = copyOpacity;
          copyRef.current.style.opacity = copyOpacity;
          copyRef.current.style.pointerEvents = pCopy >= 0.95 ? "none" : "auto";
        }
      }

      // 2. Tunnel slowly flies forward / zooms toward viewer and keeps rotating continuously
      const nowSec = now / 1000;
      const baseSpin = nowSec * 0.08;

      for (let i = 0; i < rings.length; i++) {
        const dir = i % 2 === 0 ? 1 : -1;
        rings[i].rotation.y = reduceMotion ? 0 : baseSpin * dir + p * twist[i];
      }

      pointer.x += (pointer.tx - pointer.x) * (1 - Math.exp(-dt * 3));
      pointer.y += (pointer.ty - pointer.y) * (1 - Math.exp(-dt * 3));

      const currentIsPhone = window.innerWidth < 768;

      if (!reduceMotion) {
        const desktopPanelW = RADIUS * ((2 * Math.PI) / 12) * FILL;
        const desktopPanelH = desktopPanelW / 1.6;
        const desktopRingStep = desktopPanelH * (1 + RING_GAP);
        const desktopFloorY = topY - 15 * desktopRingStep - 0.6;
        const desktopDistance = (topY + 3.2) - (desktopFloorY + 1.8);

        let camYStart = topY + 3.2;
        let flyDistance = desktopDistance;

        if (currentIsPhone) {
          camYStart = topY + 3.2 + Math.max(4.8, (1 - camera.aspect) * 10);
          flyDistance = desktopDistance * 0.35;
        }

        const camY = THREE.MathUtils.lerp(camYStart, camYStart - flyDistance, p);
        camera.position.set(pointer.x * 0.35, camY, pointer.y * 0.35);
        const roll = p * 1.2;
        camera.up.set(Math.sin(roll), 0, -Math.cos(roll));
        camera.lookAt(pointer.x * 0.9, camY - 10, pointer.y * 0.9);
      } else {
        camera.position.set(0, topY + 2.5, 0);
        camera.lookAt(0, floorY, 0);
      }

      for (const ring of rings) {
        for (const child of ring.children) {
          const mesh = child as THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
          if (!mesh.userData.still) continue;
          mesh.material.map!.offset.y = 0.28 * (0.5 + 0.5 * Math.sin(mesh.userData.phase + p * 14));
        }
      }

      const onCanvas = Math.abs(hover.x) <= 1 && Math.abs(hover.y) <= 1;
      filmWaves.update(now, hover.x * press.uAspect.value, hover.y, onCanvas);

      if (!lost) renderer.render(scene, camera);

      // 3. Tie ring fade-out to gallery position
      let targetFadeOpacity = 0;
      const headingEl = document.querySelector("#gallery h2") || document.getElementById("gallery");
      const targetCenter = window.innerHeight * 0.5;

      if (!currentIsPhone) {
        if (headingEl) {
          const headingTop = headingEl.getBoundingClientRect().top;
          if (headingTop > targetCenter) {
            targetFadeOpacity = p * 0.3;
          } else {
            const coverProgress = clamp01((targetCenter - headingTop) / (window.innerHeight * 0.4));
            targetFadeOpacity = 0.3 + coverProgress * 0.7;
          }
        } else {
          targetFadeOpacity = p <= 0.85 ? p * 0.3 : 0.3 + range(p, 0.85, 1.0) * 0.7;
        }
      } else {
        if (headingEl) {
          const headingTop = headingEl.getBoundingClientRect().top;
          if (headingTop > targetCenter) {
            targetFadeOpacity = 0;
          } else {
            const coverProgress = clamp01((targetCenter - headingTop) / (window.innerHeight * 0.4));
            targetFadeOpacity = coverProgress;
          }
        } else {
          targetFadeOpacity = p <= 0.85 ? 0 : range(p, 0.85, 1.0);
        }
      }

      const fadeOpacityStr = targetFadeOpacity.toFixed(3);
      if (fadeRef.current && fadeOpacityStr !== lastFadeOpacity) {
        lastFadeOpacity = fadeOpacityStr;
        fadeRef.current.style.opacity = fadeOpacityStr;
      }

      raf = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (!isRunning && visible && !document.hidden && !lost) {
        isRunning = true;
        last = performance.now();
        syncVideos();
        raf = requestAnimationFrame(tick);
      }
    };

    const stopLoop = () => {
      if (isRunning) {
        isRunning = false;
        if (raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
        syncVideos();
      }
    };

    const updateVisibility = () => {
      const rect = section.getBoundingClientRect();
      const inViewport = rect.bottom > 0 && rect.top < window.innerHeight;
      if (visible && inViewport && !document.hidden && !lost) {
        startLoop();
      } else {
        stopLoop();
      }
    };

    const onScroll = () => {
      updateVisibility();
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      updateVisibility();
    });
    io.observe(section);

    const onVisibilityChange = () => {
      updateVisibility();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    const onLost = (e: Event) => {
      e.preventDefault();
      lost = true;
      stopLoop();
      setHasContextLost(true);
    };
    const onRestored = () => {
      lost = false;
      setHasContextLost(false);
      lastDrawn = -1;
      updateVisibility();
    };
    canvasEl.addEventListener("webglcontextlost", onLost);
    canvasEl.addEventListener("webglcontextrestored", onRestored);

    updateVisibility();

    return () => {
      stopLoop();
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("scroll", onScroll);
      canvasEl.removeEventListener("webglcontextlost", onLost);
      canvasEl.removeEventListener("webglcontextrestored", onRestored);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      materials.forEach((m) => {
        m.map?.dispose();
        m.dispose();
      });
      baseTextures.forEach((t) => t.dispose());
      videos.forEach((v) => {
        v.pause();
        v.removeAttribute("src");
        v.load();
      });
      geometry.dispose();
      roundedMask.dispose();
      shaft.geometry.dispose();
      shaft.material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [screens]);

  const heightStyle = length ? { height: `${length * 100}svh` } : undefined;

  return (
    <section
      ref={sectionRef}
      className={cn("relative bg-background text-foreground h-[160svh] md:h-[200svh]", className)}
      style={heightStyle}
      aria-label={ariaLabel || title}
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
        <div ref={canvasHostRef} className="absolute inset-0" />
        {hasContextLost && (
          <div className="absolute inset-0 bg-neutral-950 flex items-center justify-center">
            <Media
              src={screens[0] || DEFAULT_SCREENS[0]}
              alt={title}
              className="h-full w-full object-cover opacity-60 filter blur-[1px]"
            />
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,color-mix(in_srgb,var(--background)_45%,transparent)_0%,transparent_40%,color-mix(in_srgb,var(--background)_85%,transparent)_100%)]" />
        <div ref={fadeRef} className="pointer-events-none absolute inset-0 bg-background opacity-0 z-[5]" />
        
        {/* Soft gradient mask on bottom of ring stage so it dissolves smoothly into page background without hard edges */}
        <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-32 sm:h-48 md:h-64 bg-gradient-to-t from-background via-background/80 to-transparent z-[6]" />

        <div ref={copyRef} className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-5 px-5 text-center will-change-transform">
          {label && (
            <p className="font-mono text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)] text-muted-foreground">
              {label}
            </p>
          )}
          <h1 className={cn("max-w-[20ch] text-balance text-[length:var(--text-h1)] leading-[1.05] tracking-[var(--heading-tracking)] text-foreground [font-family:var(--font-heading)] [font-weight:var(--heading-weight)] [filter:drop-shadow(0_10px_30px_color-mix(in_srgb,var(--background)_80%,transparent))]", titleClassName)}>
            {title}
          </h1>
          {(subtitle || description) && (
            <Subtitle3D text={subtitle || description || ""} />
          )}
          {(primaryButton || secondaryButton) && (
            <div className="pointer-events-auto flex flex-wrap justify-center gap-3 pt-2">
              {primaryButton && (
                <a href={primaryButton.href} className="btn-primary">
                  <span className="btn-label">{primaryButton.text}</span>
                </a>
              )}
              {secondaryButton && (
                <a href={secondaryButton.href} className="btn-link">
                  <span className="btn-label">{secondaryButton.text}</span>
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default ScreenWellHero;
