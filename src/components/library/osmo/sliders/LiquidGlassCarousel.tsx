import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import * as THREE from "three";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { ChevronLeft, ChevronRight, Frame } from "lucide-react";
import Media from "@/components/kit/Media";
import { getImageVariant, getOriginalUrl } from "@/utils/imageUtils";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

export interface LiquidGlassItem {
  image: string;
  title: string;
  subtitle?: string;
  alt?: string;
  href?: string;
  category?: string;
}

interface LiquidGlassCarouselProps {
  items?: LiquidGlassItem[];
  wheel?: "horizontal" | "all" | "off";
  lensColor?: string;
  className?: string;
  onInspect?: (item: LiquidGlassItem) => void;
}

const defaultItems: LiquidGlassItem[] = [
  { image: "https://img.b2bpic.net/free-photo/sunset-desert-dunes_23-2152010442.jpg", title: "Northbound", subtitle: "Fjord Route Field Guide" },
  { image: "https://img.b2bpic.net/free-photo/hard-rock-abstract-background_23-2148978441.jpg", title: "Field Notes", subtitle: "Moving Weather Study" },
  { image: "https://img.b2bpic.net/free-photo/beautiful-nature-aerial-view_23-2151912613.jpg", title: "Granite", subtitle: "Vertical Face Record" },
  { image: "https://img.b2bpic.net/free-photo/mesmerizing-shot-rocky-shore-sunset_181624-45961.jpg", title: "Long Road", subtitle: "Horizon Line Journal" },
  { image: "https://img.b2bpic.net/free-photo/pathway-foggy-woods_395237-84.jpg", title: "Shoreline", subtitle: "Dusk Coast Editorial" },
];

const vertexShader = `
  varying vec2 vUv;
  void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

const fragmentShader = `
  #define PI 3.14159265
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uTex;
  uniform vec2  uCenter;
  uniform float uSizeX;
  uniform float uSizeY;
  uniform float uAspect;
  uniform float uZoom;
  uniform float uDispersion;
  uniform float uGlow;
  uniform float uWhiteGlow;
  uniform float uNovaSize;
  uniform float uBlueRing;
  uniform float uRingRadius;
  uniform float uRingWidth;
  uniform float uShimmer;
  uniform float uShimmerFreq;
  uniform float uShimmerSpeed;
  uniform float uShimmerDepth;
  uniform float uTime;
  uniform float uRimStart;
  uniform float uRimTangential;
  uniform float uRimFreq1;
  uniform float uRimFreq2;
  uniform vec3  uBlueColor;
  uniform float uRimLine;
  uniform float uRimLinePos;
  uniform float uRimLineWidth;
  uniform float uVignette;
  uniform float uVignetteSize;
  uniform float uRotation;
  uniform int   uSamples;
  uniform float uInner;
  const int MAX_SAMPLES = 16;
  vec3 scene(vec2 at) { return texture2D(uTex, vec2((at.x - 0.5) * uInner + 0.5, at.y)).rgb; }
  vec3 discLens(vec2 center, float aspectCorrect, out float outA) {
    vec2 p = (vUv - center);
    p.x *= aspectCorrect;
    float ca = cos(uRotation), sa = sin(uRotation);
    p = mat2(ca, -sa, sa, ca) * p;
    vec2 halfSize = vec2(uSizeX, uSizeY);
    float dist = length(p / halfSize);
    outA = 0.0;
    float maskND = dist;
    if (maskND > 1.0) return vec3(0.0);
    float shapeND = clamp(maskND, 0.0, 1.0);
    float nd = clamp(dist, 0.0, 1.0);
    vec2  offset = vUv - center;
    vec2  radialDir = normalize(offset + 1e-6);
    vec2  tangentDir = vec2(-radialDir.y, radialDir.x);
    float angle = atan(p.y, p.x);
    float pull = uZoom * 0.30 * (nd * nd);
    float rimStrength = smoothstep(uRimStart, 1.0, nd);
    float fluidWave = sin(angle * uRimFreq1) * 0.55 + sin(angle * uRimFreq2) * 0.25;
    float rScreen = (uSizeX + uSizeY) * 0.5;
    vec2  rimOff = tangentDir * fluidWave * rimStrength * rScreen * uRimTangential;
    vec2 baseUV = center + offset * (1.0 - pull) + rimOff;
    float rimMask = smoothstep(0.55, 1.0, nd);
    vec2  dispDir = offset * uDispersion * 0.004 * rimMask;
    int N = uSamples;
    if (N < 2) N = 2;
    if (N > MAX_SAMPLES) N = MAX_SAMPLES;
    vec3 col = vec3(0.0);
    vec3 caW = vec3(0.0);
    for (int i = 0; i < MAX_SAMPLES; i++) {
      if (i >= N) break;
      float t = float(i) / float(N - 1);
      vec2 sUV = baseUV + dispDir * (t - 0.5);
      vec3 s = scene(sUV);
      vec3 w = vec3(
        exp(-pow((t - 0.00) / 0.38, 2.0)),
        exp(-pow((t - 0.50) / 0.38, 2.0)),
        exp(-pow((t - 1.00) / 0.38, 2.0))
      );
      col += s * w;
      caW += w;
    }
    col /= max(caW, vec3(0.001));
    col *= mix(0.91, 1.0, smoothstep(0.0, 0.38, shapeND));
    float r2 = shapeND * shapeND * 0.25;
    float gs = max(uNovaSize * uGlow * 0.003, 0.004);
    float nova = exp(-r2 / gs) + exp(-r2 / (gs * 7.0)) * 0.18;
    nova *= uWhiteGlow * (uGlow / 17.0) * 1.15;
    col += vec3(nova);
    float dC = shapeND * 0.5;
    float tR = clamp(uRingRadius, 0.1, 0.49);
    float rW = max(uRingWidth, 0.003);
    float ring = exp(-pow((dC - tR) / rW, 2.0));
    ring *= uBlueRing * (uGlow / 17.0) * 1.8;
    if (uShimmer > 0.5) ring *= sin(angle * uShimmerFreq + uTime * uShimmerSpeed) * uShimmerDepth + (1.0 - uShimmerDepth);
    float ringAura = exp(-pow((dC - tR) / (rW * 6.0), 2.0)) * 0.28 * uBlueRing * (uGlow / 17.0);
    col += uBlueColor * (ring + ringAura);
    col += vec3(exp(-pow((dC - uRimLinePos) / max(uRimLineWidth, 0.0001), 2.0)) * uRimLine);
    outA = smoothstep(1.0, 0.93, maskND);
    return col;
  }
  void main(){
    vec3 base = scene(vUv);
    vec3 outc = base;
    float a = 0.0;
    vec3 c = discLens(uCenter, uAspect, a);
    outc = mix(outc, c, a);
    if (uVignette > 0.001) {
      vec2 vc = vUv - 0.5;
      vc.x *= uAspect;
      float d = length(vc) / max(uVignetteSize, 0.0001);
      float vig = 1.0 - uVignette * smoothstep(0.5, 1.0, d);
      outc *= clamp(vig, 0.0, 1.0);
    }
    gl_FragColor = vec4(outc, 1.0);
  }
`;

const toColor = (css: string, fallback: string) => {
  if (typeof document === "undefined") return new THREE.Color(fallback);
  const c = document.createElement("canvas");
  c.width = 1;
  c.height = 1;
  const ctx = c.getContext("2d");
  if (!ctx) return new THREE.Color(fallback);
  ctx.fillStyle = fallback;
  ctx.fillStyle = css;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return new THREE.Color().setRGB(r / 255, g / 255, b / 255, THREE.SRGBColorSpace);
};

const backgroundOf = (element: HTMLElement) => {
  let node: HTMLElement | null = element;
  while (node && node !== document.documentElement) {
    const color = getComputedStyle(node).backgroundColor;
    if (color && color !== "transparent" && color !== "rgba(0, 0, 0, 0)") return color;
    node = node.parentElement;
  }
  return "#0f0f12";
};

export const LiquidGlassCarousel = ({
  items = defaultItems,
  wheel = "horizontal",
  lensColor,
  className,
  onInspect
}: LiquidGlassCarouselProps) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLElement | null)[]>([]);
  const goRef = useRef<(step: number) => void>(() => {});
  const [canvasOn, setCanvasOn] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const mount = canvasRef.current;
    if (!wrapper || !mount || !items.length) return;

    const sideRoom = 0.35;
    const lensWidth = 1.1;
    const lensHeight = 0.85;
    const lensRotation = 90;
    const lensWidthNarrow = 1.15;
    const lensHeightNarrow = 0.85;
    const lensRotationNarrow = 90;
    const narrowBreakpoint = 768;
    const repeats = 4;
    const ease = 0.09;
    const dragSpeed = 1.6;
    const touchSpeed = 1;
    const touchEase = 0.22;
    const friction = 0.865;
    const snapIdle = 120;
    const snapEase = 0.05;
    const shrinkMax = 60;
    const shrinkAttack = 0.25;
    const shrinkDecay = 0.06;
    const clickSlop = 6;
    const touchClickSlop = 12;
    const flickIdle = 90;

    const setup = () => {
      const total = items.length;
      let W = Math.max(1, mount.clientWidth);
      let H = Math.max(1, mount.clientHeight);
      let narrow = W < narrowBreakpoint;
      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, canvas: mount });
      } catch {
        setWebglFailed(true);
        return undefined;
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2.0));
      renderer.setSize(W, H, false);
      renderer.setClearColor(toColor(backgroundOf(wrapper), "#0f0f12"), 1);
      const scene = new THREE.Scene();
      const camera = new THREE.OrthographicCamera(-W / 2, W / 2, H / 2, -H / 2, -100, 100);
      camera.position.z = 10;
      const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
      const sources: { tex: THREE.Texture | null; aspect: number; loading?: boolean; loadedW?: number }[] = items.map(() => ({ tex: null, aspect: 1, loading: false, loadedW: 0 }));
      const loader = new THREE.TextureLoader();
      loader.setCrossOrigin("anonymous");
      let disposed = false;

      const getItemDimensions = (aspect: number) => {
        const maxW = narrow ? W * 0.94 : W * 0.90;
        const maxH = narrow
          ? Math.min(H - 110, window.innerHeight * 0.70)
          : Math.min(H - 130, window.innerHeight * 0.75);

        let w = maxH * aspect;
        let h = maxH;
        if (w > maxW) {
          w = maxW;
          h = w / aspect;
        }
        return { w, h };
      };

      const getFullSharpnessWidth = (displayedCssWidth: number, dprVal: number): number => {
        const targetPx = Math.ceil(displayedCssWidth * Math.min(dprVal, 2.0));
        if (targetPx <= 800) return 800;
        if (targetPx <= 1200) return 1200;
        if (targetPx <= 1600) return 1600;
        return 2000;
      };

      const getTextureWidth = (displayedCssWidth: number, dprVal: number, isCurrent: boolean): number => {
        const fullW = getFullSharpnessWidth(displayedCssWidth, dprVal);
        if (isCurrent) return fullW;
        if (fullW === 800) return 400;
        if (fullW === 1200) return 800;
        if (fullW === 1600) return 1200;
        if (fullW === 2000) return 1600;
        return 800;
      };

      const slotWidth = (index: number) => {
        const aspect = sources[index]?.aspect || 1;
        const { w } = getItemDimensions(aspect);
        const gap = narrow
          ? Math.max(W * 0.12, (W - w) / 2 + 24)
          : Math.max(W * 0.10, (W - w) / 2 + 32);
        return w + gap;
      };
      let offsets: number[] = [];
      let totalWidth = 0;
      const recomputeTotal = () => {
        offsets = [];
        let acc = 0;
        for (let i = 0; i < sources.length; i++) {
          offsets.push(acc);
          acc += slotWidth(i);
        }
        totalWidth = acc;
      };
      recomputeTotal();
      const slotCenter = (index: number) => offsets[index] + (slotWidth(index) - (narrow ? Math.max(W * 0.12, (W - getItemDimensions(sources[index]?.aspect || 1).w) / 2 + 24) : Math.max(W * 0.10, (W - getItemDimensions(sources[index]?.aspect || 1).w) / 2 + 32))) / 2;
      const centerForIndex = (index: number) => {
        const loop = Math.floor(index / total);
        const s = ((index % total) + total) % total;
        return slotCenter(s) + loop * totalWidth;
      };
      const nearestIndex = (value: number) => {
        if (!totalWidth) return 0;
        let best = 0;
        let bestDist = Infinity;
        for (let i = 0; i < total; i++) {
          const center = slotCenter(i);
          const k = Math.round((value - center) / totalWidth);
          const dist = Math.abs(center + k * totalWidth - value);
          if (dist < bestDist) {
            bestDist = dist;
            best = i + k * total;
          }
        }
        return best;
      };
      const sourceIndex = (value: number) => ((nearestIndex(value) % total) + total) % total;

      let scroll = centerForIndex(0);
      let target = scroll;
      let userInteracted = false;
      let velocity = 0;
      let prevScroll = 0;
      let scrollEnergy = 0;
      let lastInput = performance.now();
      let snapped = false;
      let lastCenter = -1;

      const loadTextureForIndex = (i: number, targetW: number) => {
        if (i < 0 || i >= total) return;
        if ((sources[i].tex && (sources[i].loadedW ?? 0) >= targetW) || sources[i].loading) return;
        sources[i].loading = true;
        const imgUrl = getImageVariant(items[i].image, targetW, "webp", 85);
        loader.load(
          imgUrl,
          (tex) => {
            sources[i].loading = false;
            if (disposed) {
              tex.dispose();
              return;
            }
            const img = tex.image as HTMLImageElement;
            if (!img || !img.naturalWidth || !img.naturalHeight) return;
            sources[i].aspect = img.naturalWidth / img.naturalHeight;
            tex.minFilter = THREE.LinearFilter;
            tex.magFilter = THREE.LinearFilter;
            tex.generateMipmaps = false;
            tex.anisotropy = Math.min(maxAnisotropy, 4);
            tex.colorSpace = THREE.SRGBColorSpace;
            tex.needsUpdate = true;

            if (sources[i].tex) {
              sources[i].tex!.dispose();
            }
            sources[i].tex = tex;
            sources[i].loadedW = targetW;

            pool.forEach((p) => {
              if (p.srcIndex === i) p.bound = false;
            });

            recomputeTotal();
            if (!userInteracted) {
              scroll = centerForIndex(0);
              target = scroll;
            }
          },
          undefined,
          () => {
            sources[i].loading = false;
            const orig = getOriginalUrl(items[i].image);
            if (orig && orig !== imgUrl) {
              loader.load(orig, (fallbackTex) => {
                if (disposed) {
                  fallbackTex.dispose();
                  return;
                }
                const img = fallbackTex.image as HTMLImageElement;
                if (!img || !img.naturalWidth || !img.naturalHeight) return;
                sources[i].aspect = img.naturalWidth / img.naturalHeight;
                fallbackTex.minFilter = THREE.LinearFilter;
                fallbackTex.magFilter = THREE.LinearFilter;
                fallbackTex.generateMipmaps = false;
                fallbackTex.anisotropy = Math.min(maxAnisotropy, 4);
                fallbackTex.colorSpace = THREE.SRGBColorSpace;
                fallbackTex.needsUpdate = true;

                if (sources[i].tex) {
                  sources[i].tex!.dispose();
                }
                sources[i].tex = fallbackTex;
                sources[i].loadedW = targetW;

                pool.forEach((p) => {
                  if (p.srcIndex === i) p.bound = false;
                });
                recomputeTotal();
              });
            }
          }
        );
      };

      const updateActiveTextures = (centerIdx: number) => {
        const windowRadius = 2;
        const activeIndices = new Set<number>();
        const currentDpr = Math.min(window.devicePixelRatio || 1, 2.0);

        for (let offset = -windowRadius; offset <= windowRadius; offset++) {
          const idx = ((centerIdx + offset) % total + total) % total;
          activeIndices.add(idx);
          const isCurrent = offset === 0;
          const aspect = sources[idx]?.aspect || 1.5;
          const dim = getItemDimensions(aspect);
          const neededW = getTextureWidth(dim.w, currentDpr, isCurrent);
          loadTextureForIndex(idx, neededW);
        }
        sources.forEach((s, i) => {
          if (s.tex && !activeIndices.has(i)) {
            s.tex.dispose();
            s.tex = null;
            s.loadedW = 0;
            pool.forEach((p) => {
              if (p.srcIndex === i) p.bound = false;
            });
          }
        });
      };

      updateActiveTextures(0);

      const panelGeometry = new THREE.PlaneGeometry(1, 1);
      const pool: { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; srcIndex: number; bound: boolean }[] = [];
      for (let r = 0; r < repeats; r++) {
        for (let i = 0; i < total; i++) {
          const mat = new THREE.MeshBasicMaterial({ color: 0x222226, transparent: true });
          const mesh = new THREE.Mesh(panelGeometry, mat);
          mesh.visible = false;
          scene.add(mesh);
          pool.push({ mesh, mat, srcIndex: i, bound: false });
        }
      }

      const dpr = renderer.getPixelRatio() || 1;
      const bufferW = () => Math.max(1, Math.round(W * dpr));
      const bufferH = () => Math.max(1, Math.round(H * dpr));
      const wideW = () => bufferW() + 2 * Math.ceil(bufferW() * sideRoom);
      const rt = new THREE.WebGLRenderTarget(wideW(), bufferH());
      const widenCamera = () => {
        const reach = (W / 2) * (wideW() / bufferW());
        camera.left = -reach;
        camera.right = reach;
        camera.top = H / 2;
        camera.bottom = -H / 2;
        camera.updateProjectionMatrix();
      };
      widenCamera();
      const lensScene = new THREE.Scene();
      const lensCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      const ringColor = (lensColor ?? getComputedStyle(wrapper).getPropertyValue("--color-accent").trim()) || "#38bdf8";
      const lensUniforms = {
        uTex: { value: rt.texture },
        uInner: { value: bufferW() / wideW() },
        uCenter: { value: new THREE.Vector2(0.5, 0.5) },
        uSizeX: { value: (narrow ? lensWidthNarrow : lensWidth) * (W / H) },
        uSizeY: { value: (narrow ? lensHeightNarrow : lensHeight) * (W / H) },
        uRotation: { value: ((narrow ? lensRotationNarrow : lensRotation) * Math.PI) / 180 },
        uAspect: { value: W / H },
        uZoom: { value: 0.4 },
        uDispersion: { value: 11 },
        uGlow: { value: 4 },
        uWhiteGlow: { value: 0.1 },
        uNovaSize: { value: 12 },
        uBlueRing: { value: 1 },
        uRingRadius: { value: 0.49 },
        uRingWidth: { value: 0.01 },
        uShimmer: { value: 1 },
        uShimmerFreq: { value: 12 },
        uShimmerSpeed: { value: 3.5 },
        uShimmerDepth: { value: 0.12 },
        uTime: { value: 0 },
        uRimStart: { value: 0.578 },
        uRimTangential: { value: 0.3 },
        uRimFreq1: { value: 2 },
        uRimFreq2: { value: 1 },
        uBlueColor: { value: toColor(ringColor || "#38bdf8", "#38bdf8") },
        uRimLine: { value: 1 },
        uRimLinePos: { value: 0.488 },
        uRimLineWidth: { value: 0.003 },
        uVignette: { value: 0 },
        uVignetteSize: { value: 0.3 },
        uSamples: { value: 16 },
      };
      const lensMat = new THREE.ShaderMaterial({ uniforms: lensUniforms, vertexShader, fragmentShader });
      const lensQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), lensMat);
      lensScene.add(lensQuad);

      const applyLook = () => {
        renderer.setClearColor(toColor(backgroundOf(wrapper), "#0f0f12"), 1);
        const current = sourceIndex(scroll);
        recomputeTotal();
        scroll = centerForIndex(current);
        target = scroll;
        lensUniforms.uAspect.value = W / H;
        lensUniforms.uSizeX.value = (narrow ? lensWidthNarrow : lensWidth) * (W / H);
        lensUniforms.uSizeY.value = (narrow ? lensHeightNarrow : lensHeight) * (W / H);
        lensUniforms.uRotation.value = ((narrow ? lensRotationNarrow : lensRotation) * Math.PI) / 180;
      };

      type PanelRect = { left: number; right: number; top: number; bottom: number; poolIdx: number; srcIndex: number; centerX: number };
      let panelRects: PanelRect[] = [];
      let centeredPanel: { srcIndex: number; poolIdx: number } | null = null;
      const layout = () => {
        panelRects = [];
        centeredPanel = null;
        let centeredDist = Infinity;
        const half = W * (0.5 + sideRoom);
        pool.forEach((p, poolIdx) => {
          const rep = Math.floor(poolIdx / total);
          const i = p.srcIndex;
          const src = sources[i];
          let x = slotCenter(i) - scroll;
          x = ((x % totalWidth) + totalWidth) % totalWidth;
          x += (rep - Math.floor(repeats / 2)) * totalWidth;
          if (x > half + totalWidth) x -= totalWidth * repeats;
          const centerX = x;
          if (Math.abs(centerX) > half + slotWidth(i)) {
            p.mesh.visible = false;
            return;
          }
          const shrink = 1 - 0.18 * scrollEnergy;
          const dim = getItemDimensions(src.aspect);
          const h = dim.h * shrink;
          const w = dim.w * shrink;
          if (src.tex && !p.bound) {
            p.mat.map = src.tex;
            p.mat.color.set(0xffffff);
            p.mat.needsUpdate = true;
            p.bound = true;
          }
          p.mesh.visible = true;
          p.mesh.position.set(centerX, 0, 0);
          p.mesh.scale.set(w, h, 1);
          const sx = centerX + W / 2;
          const sy = H / 2;
          panelRects.push({ left: sx - w / 2, right: sx + w / 2, top: sy - h / 2, bottom: sy + h / 2, poolIdx, srcIndex: i, centerX });
          if (Math.abs(centerX) < centeredDist) {
            centeredDist = Math.abs(centerX);
            centeredPanel = { srcIndex: i, poolIdx };
          }
        });
      };

      const el = mount;
      el.style.touchAction = wheel === "all" ? "none" : "pan-y";
      const rectOf = (px: number, py: number) => {
        const bounds = el.getBoundingClientRect();
        const x = px - bounds.left;
        const y = py - bounds.top;
        for (let i = 0; i < panelRects.length; i++) {
          const r = panelRects[i];
          if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return r;
        }
        return null;
      };

      let dragging = false;
      let dragPointerId: number | null = null;
      let dragLastX = 0;
      let dragDist = 0;
      let dragVel = 0;
      let dragMoveT = 0;
      let suppressClick = false;
      let dragPointerType = "mouse";
      let lastPointerX = NaN;
      let lastPointerY = NaN;
      let pointerInside = false;
      let lastPointerType = "mouse";
      const setHover = (on: boolean) => {
        el.style.cursor = dragging ? "grabbing" : on ? "grab" : "";
      };
      const refreshHover = () => {
        if (!pointerInside || lastPointerType !== "mouse") return;
        if (!Number.isFinite(lastPointerX)) return;
        setHover(rectOf(lastPointerX, lastPointerY) !== null);
      };
      let wheelLastTime = 0;
      const onWheel = (e: WheelEvent) => {
        if (wheel === "off") return;
        if (!pointerInside) return;
        e.preventDefault();
        userInteracted = true;
        const now = performance.now();
        if (now - wheelLastTime > 120) {
          wheelLastTime = now;
          const dy = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
          if (dy > 0) {
            goRef.current(1);
          } else if (dy < 0) {
            goRef.current(-1);
          }
        }
      };
      const onKeyDown = (e: KeyboardEvent) => {
        if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          goRef.current(-1);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          goRef.current(1);
        }
      };
      window.addEventListener("keydown", onKeyDown);
      const onPointerDown = (e: PointerEvent) => {
        suppressClick = false;
        if (dragging) return;
        if (e.button !== 0 && e.pointerType === "mouse") return;
        dragging = true;
        dragPointerId = e.pointerId;
        dragPointerType = e.pointerType || "mouse";
        try {
          el.setPointerCapture(e.pointerId);
        } catch {
          dragPointerId = e.pointerId;
        }
        dragLastX = e.clientX;
        lastPointerX = e.clientX;
        lastPointerY = e.clientY;
        dragDist = 0;
        dragVel = 0;
        dragMoveT = performance.now();
        setHover(false);
        velocity = 0;
        userInteracted = true;
        snapped = false;
        lastInput = dragMoveT;
      };
      const onPointerMove = (e: PointerEvent) => {
        if (dragging && e.pointerId === dragPointerId) {
          const sens = dragPointerType === "mouse" ? dragSpeed : touchSpeed;
          const dx = e.clientX - dragLastX;
          dragLastX = e.clientX;
          dragDist += Math.abs(dx);
          target -= dx * sens;
          dragVel = dragVel * 0.6 + -dx * sens * 0.4;
          dragMoveT = performance.now();
          lastInput = dragMoveT;
          snapped = false;
        }
        lastPointerX = e.clientX;
        lastPointerY = e.clientY;
        lastPointerType = e.pointerType || "mouse";
        pointerInside = true;
        if (e.pointerType !== "mouse") return;
        setHover(rectOf(e.clientX, e.clientY) !== null);
      };
      const onPointerUp = (e: PointerEvent) => {
        if (!dragging) return;
        if (dragPointerId !== null && e.pointerId !== dragPointerId) return;
        dragging = false;
        if (dragPointerId !== null) {
          if (el.hasPointerCapture(dragPointerId)) el.releasePointerCapture(dragPointerId);
          dragPointerId = null;
        }
        velocity = performance.now() - dragMoveT > flickIdle ? 0 : dragVel;
        dragVel = 0;
        lastInput = performance.now();
        snapped = false;
        suppressClick = dragDist > (dragPointerType === "mouse" ? clickSlop : touchClickSlop);
        if (dragPointerType === "mouse") setHover(rectOf(lastPointerX, lastPointerY) !== null);
        else setHover(false);
      };
      const onEnter = (e: PointerEvent) => {
        pointerInside = true;
        lastPointerType = e.pointerType || "mouse";
      };
      const onLeave = () => {
        pointerInside = false;
        setHover(false);
      };
      const followLink = (srcIndex: number, e: MouseEvent) => {
        const item = items[srcIndex];
        if (onInspect) {
          onInspect(item);
          return;
        }
        const node = itemRefs.current[srcIndex];
        if (node instanceof HTMLAnchorElement && node.href) {
          if (e.metaKey || e.ctrlKey || e.shiftKey || node.target === "_blank") {
            window.open(node.href, node.target || "_blank", "noopener");
            return;
          }
          node.click();
        }
      };
      const onClick = (e: MouseEvent) => {
        if (suppressClick) {
          suppressClick = false;
          return;
        }
        const hit = rectOf(e.clientX, e.clientY);
        if (!hit) return;
        if (centeredPanel && hit.poolIdx === centeredPanel.poolIdx) {
          followLink(hit.srcIndex, e);
          return;
        }
        userInteracted = true;
        velocity = 0;
        target = centerForIndex(nearestIndex(scroll + hit.centerX));
        snapped = true;
        setHover(false);
      };

      goRef.current = (step) => {
        userInteracted = true;
        velocity = 0;
        target = centerForIndex(nearestIndex(target) + step);
        snapped = true;
      };

      el.addEventListener("wheel", onWheel, { passive: false });
      el.addEventListener("pointerdown", onPointerDown);
      el.addEventListener("pointermove", onPointerMove);
      el.addEventListener("pointerup", onPointerUp);
      el.addEventListener("pointercancel", onPointerUp);
      el.addEventListener("pointerenter", onEnter);
      el.addEventListener("pointerleave", onLeave);
      el.addEventListener("click", onClick);

      let raf = 0;
      let visible = true;
      const tick = () => {
        if (!dragging) {
          target += velocity;
          velocity *= friction;
          if (Math.abs(velocity) < 0.05) velocity = 0;
          if (!snapped && performance.now() - lastInput > snapIdle) {
            target = centerForIndex(nearestIndex(scroll));
            snapped = true;
          }
        }
        const follow = dragging && dragPointerType !== "mouse" ? touchEase : snapped ? snapEase : ease;
        scroll += (target - scroll) * follow;
        const ci = sourceIndex(scroll);
        if (ci !== lastCenter) {
          lastCenter = ci;
          setActive(ci);
          updateActiveTextures(ci);
        }
        const rawSpeed = scroll - prevScroll;
        prevScroll = scroll;
        const norm = Math.min(1, Math.abs(rawSpeed) / Math.max(1, shrinkMax));
        const k = norm > scrollEnergy ? shrinkAttack : shrinkDecay;
        scrollEnergy += (norm - scrollEnergy) * k;
        layout();
        refreshHover();
        lensUniforms.uTime.value = performance.now() * 0.001;
        if (!lost) {
          renderer.setRenderTarget(rt);
          renderer.render(scene, camera);
          renderer.setRenderTarget(null);
          renderer.render(lensScene, lensCam);
        }
        raf = visible ? requestAnimationFrame(tick) : 0;
      };

      let lost = false;
      const onContextLost = (e: Event) => {
        e.preventDefault();
        lost = true;
      };
      const onContextRestored = () => {
        lost = false;
      };
      mount.addEventListener("webglcontextlost", onContextLost);
      mount.addEventListener("webglcontextrestored", onContextRestored);

      const viewObserver = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !raf) tick();
      });
      viewObserver.observe(mount);

      const onResize = () => {
        const nextW = mount.clientWidth;
        const nextH = mount.clientHeight;
        if (!nextW || !nextH) return;
        W = nextW;
        H = nextH;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2.0));
        renderer.setSize(W, H, false);
        widenCamera();
        rt.setSize(wideW(), bufferH());
        lensUniforms.uInner.value = bufferW() / wideW();
        narrow = W < narrowBreakpoint;
        applyLook();
        if (lastCenter >= 0) updateActiveTextures(lastCenter);
      };
      const resizeObserver = new ResizeObserver(onResize);
      resizeObserver.observe(mount);
      setCanvasOn(true);
      tick();

      return () => {
        disposed = true;
        cancelAnimationFrame(raf);
        resizeObserver.disconnect();
        viewObserver.disconnect();
        window.removeEventListener("keydown", onKeyDown);
        mount.removeEventListener("webglcontextlost", onContextLost);
        mount.removeEventListener("webglcontextrestored", onContextRestored);
        el.removeEventListener("wheel", onWheel);
        el.removeEventListener("pointerdown", onPointerDown);
        el.removeEventListener("pointermove", onPointerMove);
        el.removeEventListener("pointerup", onPointerUp);
        el.removeEventListener("pointercancel", onPointerUp);
        el.removeEventListener("pointerenter", onEnter);
        el.removeEventListener("pointerleave", onLeave);
        el.removeEventListener("click", onClick);
        el.style.cursor = "";
        renderer.dispose();
        rt.dispose();
        lensQuad.geometry.dispose();
        lensMat.dispose();
        panelGeometry.dispose();
        pool.forEach((p) => p.mat.dispose());
        sources.forEach((s) => s.tex?.dispose());
        setCanvasOn(false);
      };
    };

    const isReduceMotion = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (isReduceMotion) {
      setWebglFailed(true);
      return;
    }

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => setup());
    return () => mm.revert();
  }, [items, wheel, lensColor, onInspect]);

  useEffect(() => {
    const el = captionRef.current;
    if (!el || !canvasOn) return;
    const tween = gsap.fromTo(el, { yPercent: 20, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.35, ease: "power3.out" });
    return () => {
      tween.kill();
    };
  }, [active, canvasOn]);

  const current = items[active] ?? items[0];

  return (
    <div
      ref={wrapperRef}
      className={cn(
        "relative flex h-[75svh] min-h-[460px] max-h-[calc(100svh-120px)] md:h-[82dvh] md:min-h-[580px] w-full items-center justify-center overflow-hidden rounded-[var(--radius-card)] border border-border bg-[#0b0c10] text-foreground shadow-2xl",
        className
      )}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={cn("absolute inset-0 block size-full select-none [-webkit-tap-highlight-color:transparent] [-webkit-touch-callout:none]", !canvasOn && "invisible")}
      />

      {/* Side Carousel Navigation Arrows */}
      <button
        type="button"
        aria-label="Previous photo"
        onClick={() => goRef.current(-1)}
        className="absolute left-2 sm:left-6 md:left-8 top-1/2 -translate-y-1/2 z-30 flex size-11 sm:size-12 md:size-14 items-center justify-center rounded-full border border-white/25 bg-black/70 text-white backdrop-blur-xl shadow-2xl transition-all hover:bg-accent hover:text-accent-foreground hover:scale-110 cursor-pointer focus:outline-none focus:ring-2 focus:ring-accent opacity-85 sm:opacity-100"
      >
        <ChevronLeft className="h-6 w-6 sm:h-7 sm:w-7" />
      </button>

      <button
        type="button"
        aria-label="Next photo"
        onClick={() => goRef.current(1)}
        className="absolute right-2 sm:right-6 md:right-8 top-1/2 -translate-y-1/2 z-30 flex size-11 sm:size-12 md:size-14 items-center justify-center rounded-full border border-white/25 bg-black/70 text-white backdrop-blur-xl shadow-2xl transition-all hover:bg-accent hover:text-accent-foreground hover:scale-110 cursor-pointer focus:outline-none focus:ring-2 focus:ring-accent opacity-85 sm:opacity-100"
      >
        <ChevronRight className="h-6 w-6 sm:h-7 sm:w-7" />
      </button>

      {/* Fallback view: Only mounted when WebGL canvas fails */}
      {webglFailed && (
        <div className="absolute inset-0 flex snap-x snap-mandatory items-center justify-start gap-4 overflow-x-auto px-8 no-scrollbar">
          {items.map((item, i) => {
            const body = (
              <>
                <Media
                  src={getImageVariant(item.image, 400, "webp")}
                  alt={item.alt ?? item.title}
                  loading="lazy"
                  decoding="async"
                  className="block max-h-[65svh] w-auto max-w-[94vw] object-contain rounded-[var(--radius-image)]"
                />
                <div className="mt-3">
                  <p className="text-base font-[family-name:var(--font-heading)] leading-tight">{item.title}</p>
                  {(item.subtitle || item.category) && <p className="font-mono text-xs uppercase text-accent mt-0.5">{item.subtitle ?? item.category}</p>}
                </div>
              </>
            );
            return item.href ? (
              <a
                key={i}
                href={item.href}
                ref={(node: HTMLAnchorElement | null) => {
                  itemRefs.current[i] = node;
                }}
                className="flex-none snap-center"
              >
                {body}
              </a>
            ) : (
              <div
                key={i}
                ref={(node: HTMLDivElement | null) => {
                  itemRefs.current[i] = node;
                }}
                className="flex-none snap-center"
              >
                {body}
              </div>
            );
          })}
        </div>
      )}

      {canvasOn && current && (
        <>
          {/* Glass Lens Hint Badge */}
          <div className="pointer-events-none absolute left-3 top-3 sm:left-6 sm:top-5 z-20 hidden lg:flex items-center gap-2 rounded-full border border-white/15 bg-black/50 px-3 py-1 sm:px-3.5 sm:py-1.5 backdrop-blur-xl">
            <span className="h-2 w-2 rounded-full bg-accent animate-pulse" />
            <span className="font-mono text-[10px] sm:text-xs font-semibold tracking-wide text-white">
              Liquid Glass Lens // Swipe or use arrows
            </span>
          </div>

          {/* Active Title Caption */}
          <div ref={captionRef} aria-live="polite" className="pointer-events-none absolute left-1/2 top-3 sm:top-5 z-20 -translate-x-1/2 px-4 text-center max-w-[85vw]">
            {(current.subtitle || current.category) && (
              <span className="font-mono text-[10px] sm:text-xs font-bold uppercase tracking-widest text-accent mb-0.5 inline-block">
                {current.subtitle ?? current.category}
              </span>
            )}
            <h3 className="font-[family-name:var(--font-heading)] text-lg sm:text-2xl md:text-3xl font-medium tracking-tight text-white drop-shadow-md truncate">
              {current.title}
            </h3>
          </div>

          {/* Controls Bar at bottom */}
          <div className="absolute bottom-3 sm:bottom-5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-3 rounded-full border border-white/20 bg-black/60 px-3.5 py-1.5 sm:px-4 sm:py-2 backdrop-blur-xl shadow-2xl">
            <button
              type="button"
              aria-label="Previous photo"
              onClick={() => goRef.current(-1)}
              className="group/ctrl cursor-pointer min-h-[44px] min-w-[44px] rounded-full bg-white/10 p-2 text-white transition-all hover:bg-accent hover:text-accent-foreground hover:scale-105 flex items-center justify-center"
            >
              <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>
            <p className="min-w-[4em] text-center font-mono text-[11px] sm:text-xs font-bold tabular-nums text-white">
              {`${String(active + 1).padStart(2, "0")} / ${String(items.length).padStart(2, "0")}`}
            </p>
            <button
              type="button"
              aria-label="Next photo"
              onClick={() => goRef.current(1)}
              className="group/ctrl cursor-pointer min-h-[44px] min-w-[44px] rounded-full bg-white/10 p-2 text-white transition-all hover:bg-accent hover:text-accent-foreground hover:scale-105 flex items-center justify-center"
            >
              <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>
            {onInspect && (
              <button
                type="button"
                onClick={() => onInspect(current)}
                className="ml-1 sm:ml-2 flex min-h-[44px] items-center gap-1.5 rounded-full bg-accent px-3 py-1.5 font-mono text-[11px] sm:text-xs font-semibold text-accent-foreground transition-all hover:scale-105 cursor-pointer"
              >
                <Frame className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Inspect</span>
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default LiquidGlassCarousel;
