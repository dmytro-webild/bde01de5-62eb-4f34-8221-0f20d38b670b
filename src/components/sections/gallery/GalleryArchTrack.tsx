import { Fragment, useRef, useState, useEffect, type MouseEvent } from "react";
import { motion, AnimatePresence, useInView, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { Sparkles, Rotate3d, Sliders, X, Grid, Compass, ZoomIn, Eye, ArrowRight, ArrowLeft } from "lucide-react";
import HorizontalScrollSection from "@/components/animation/HorizontalScrollSection";
import { useKitMotion } from "@/components/kit/kitMotion";
import Media, { MotionMedia } from "@/components/kit/Media";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

export type Project = {
  title: string;
  date?: string;
  imageSrc: string;
  imageAlt?: string;
  href?: string;
  category?: "Astrophotography" | "Architecture" | "Landscape" | "Portrait" | string;
  details?: string;
  location?: string;
};

type GalleryArchTrackProps = {
  title?: string;
  label?: string;
  items?: Project[];
  ariaLabel?: string;
  className?: string;
};

const TRAVEL = 0.14;
const SHIFT = (TRAVEL / (1 + 2 * TRAVEL)) * 100;
const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const pad = (value: number) => String(value).padStart(2, "0");

const DEFAULT_ITEMS: Project[] = [
  {
    title: "Celestial Ridge",
    date: "_02.26",
    imageSrc: "https://img.b2bpic.net/free-photo/starry-sky-town_23-2151642630.jpg",
    imageAlt: "Starry sky over the town",
    category: "Astrophotography",
    location: "High Desert Observatory",
    details: "Deep night-sky exposure highlighting stellar constellations and crisp mountain contours.",
    href: "#contact-arch-window"
  },
  {
    title: "Highland Mist",
    date: "_01.26",
    imageSrc: "https://img.b2bpic.net/free-photo/mountain-with-fog-cloud-sequoia-national-park_649448-2574.jpg?_wi=1",
    imageAlt: "Mountain with fog and cloud in Sequoia National Park",
    category: "Landscape",
    location: "Sequoia Crest",
    details: "Archival fine art print capturing dense atmospheric fog roll over ancient pine peaks.",
    href: "#contact-arch-window"
  },
  {
    title: "Glass & Steel",
    date: "_11.25",
    imageSrc: "https://img.b2bpic.net/free-photo/beautiful-architecture-window-building-pattern_1203-2435.jpg?_wi=1",
    imageAlt: "Beautiful architecture window building pattern",
    category: "Architecture",
    location: "Civic Center Plaza",
    details: "Symmetrical geometry exploring window grid reflections, hard shadows, and steel lines.",
    href: "#contact-arch-window"
  },
  {
    title: "Nocturne Resonance",
    date: "_10.25",
    imageSrc: "https://img.b2bpic.net/free-photo/close-up-people-having-fun-bar_23-2149220928.jpg",
    imageAlt: "Close up people having fun at bar",
    category: "Astrophotography",
    location: "Live Night Amphitheater",
    details: "Vibrant live performance atmospheric light waves and deep shadow contrast.",
    href: "#contact-arch-window"
  },
  {
    title: "Coastal Horizon",
    date: "_09.25",
    imageSrc: "https://img.b2bpic.net/free-photo/cathedrals-beach-playa-de-las-catedrales-atlantic-ocean_181624-48575.jpg?_wi=1",
    imageAlt: "Cathedrals beach on Atlantic ocean",
    category: "Landscape",
    location: "Atlantic Seaboard",
    details: "Long exposure ocean tides framing natural stone cathedrals along the coastline.",
    href: "#contact-arch-window"
  },
  {
    title: "Urban Monolith",
    date: "_07.25",
    imageSrc: "https://img.b2bpic.net/free-photo/monochromatic-urban-minimal-landscape_23-2151012385.jpg?_wi=1",
    imageAlt: "Monochromatic urban minimal landscape",
    category: "Architecture",
    location: "Metropolitan Center",
    details: "Minimalist urban shadow perspective with bold monochromatic contrast.",
    href: "#contact-arch-window"
  },
  {
    title: "Studio Shadow",
    date: "_05.25",
    imageSrc: "https://img.b2bpic.net/free-photo/spotlight-portrait-golden-hour_23-2151915117.jpg?_wi=1",
    imageAlt: "Spotlight portrait during golden hour",
    category: "Portrait",
    location: "Studio Loft",
    details: "Cinematic portrait utilizing golden hour window beams and sculptured shadows.",
    href: "#contact-arch-window"
  },
  {
    title: "Desert Silence",
    date: "_03.25",
    imageSrc: "https://img.b2bpic.net/free-photo/calming-scene-with-photorealistic-idyllic-sea-landscape_23-2151358787.jpg?_wi=1",
    imageAlt: "Calming scene with photorealistic idyllic sea landscape",
    category: "Landscape",
    location: "Pacific Ridge",
    details: "Quiet coastal horizon rendered in soft pastel gradients during morning twilight.",
    href: "#contact-arch-window"
  }
];

// Interactive Preset Filters for the 3D Lightbox Playground
const PHOTO_FILTERS = [
  { id: "raw", name: "Archival Raw", filterCss: "none", description: "Original untouched archival capture" },
  { id: "astro", name: "🌌 Starry Astro", filterCss: "contrast(125%) brightness(110%) saturate(135%) hue-rotate(-10deg)", description: "Enhanced starlight contrast & cosmic glow" },
  { id: "obsidian", name: "🌑 Obsidian Mono", filterCss: "grayscale(100%) contrast(145%) brightness(95%)", description: "High-contrast darkroom silver print" },
  { id: "golden", name: "🌅 Golden Hour", filterCss: "sepia(35%) contrast(110%) brightness(105%) saturate(120%)", description: "Warm amber film warmth & soft glow" },
  { id: "cyber", name: "🔮 Cyber Night", filterCss: "hue-rotate(210deg) saturate(160%) contrast(120%)", description: "Indigo & violet nocturnal luminescence" }
] as const;

type FilterId = typeof PHOTO_FILTERS[number]["id"];

type ViewMode = "track" | "orbit" | "grid";
type TiltForce = "mild" | "dynamic" | "extreme";

const TILT_MULTIPLIER: Record<TiltForce, number> = {
  mild: 10,
  dynamic: 22,
  extreme: 35
};

// 3D Card with interactive mouse tracking & depth layers
const Card3D = ({
  item,
  index,
  drift,
  tiltForce = "dynamic",
  onInspect
}: {
  item: Project;
  index: number;
  drift?: MotionValue<string>;
  tiltForce?: TiltForce;
  onInspect: (item: Project) => void;
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rotX: 0, rotY: 0, glareX: 50, glareY: 50, isHovered: false });
  const reduce = useReducedMotion();

  const handlePointerMove = (e: MouseEvent<HTMLDivElement>) => {
    if (reduce || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const dx = (e.clientX - rect.left) / rect.width - 0.5;
    const dy = (e.clientY - rect.top) / rect.height - 0.5;
    const maxTilt = TILT_MULTIPLIER[tiltForce];

    setTilt({
      rotX: -dy * maxTilt,
      rotY: dx * maxTilt,
      glareX: (dx + 0.5) * 100,
      glareY: (dy + 0.5) * 100,
      isHovered: true
    });
  };

  const handlePointerLeave = () => {
    setTilt({ rotX: 0, rotY: 0, glareX: 50, glareY: 50, isHovered: false });
  };

  const isWide = index % 3 === 1;

  return (
    <div
      ref={cardRef}
      onMouseMove={handlePointerMove}
      onMouseLeave={handlePointerLeave}
      className={cn(
        "group relative cursor-pointer select-none [perspective:1200px]",
        isWide ? "w-[min(65svh,88vw)] md:w-[min(70svh,46vw)]" : "w-[min(54svh,82vw)] md:w-[min(58svh,38vw)]"
      )}
      onClick={() => onInspect(item)}
    >
      <div
        className="relative flex flex-col overflow-hidden rounded-[var(--radius-card)] border border-border bg-card/85 p-4 backdrop-blur-md transition-all duration-300 ease-out group-hover:border-accent/60 group-hover:shadow-2xl group-hover:shadow-accent/15"
        style={{
          transformStyle: "preserve-3d",
          transform: tilt.isHovered
            ? `perspective(1000px) rotateX(${tilt.rotX.toFixed(2)}deg) rotateY(${tilt.rotY.toFixed(2)}deg) translateZ(35px) scale(1.02)`
            : "perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px) scale(1)",
          transition: tilt.isHovered ? "transform 0.1s ease-out, border-color 0.3s, box-shadow 0.3s" : "transform 0.6s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.3s, box-shadow 0.3s"
        }}
      >
        {/* Header Metadata floating in 3D */}
        <div
          className="mb-3 flex items-center justify-between px-1 text-muted-foreground transition-transform duration-300"
          style={{ transform: tilt.isHovered ? "translateZ(30px)" : "translateZ(0px)" }}
        >
          <span className="font-mono text-[length:var(--text-label)] font-medium text-accent">
            {pad(index + 1)} // {item.category ?? "Gallery"}
          </span>
          {item.date && (
            <span className="font-mono text-[length:var(--text-label)]">
              {item.date}
            </span>
          )}
        </div>

        {/* Photo Container with 3D Image Parallax */}
        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[var(--radius-image)] bg-black/40 md:aspect-[3/4]">
          <MotionMedia
            src={item.imageSrc}
            alt={item.imageAlt ?? item.title}
            loading="lazy"
            decoding="async"
            style={{
              x: drift,
              left: drift ? `${-TRAVEL * 100}%` : 0,
              width: drift ? `${(1 + 2 * TRAVEL) * 100}%` : "100%",
              transform: tilt.isHovered
                ? `translate3d(${-tilt.rotY * 0.8}px, ${tilt.rotX * 0.8}px, 0) scale(1.1)`
                : "translate3d(0,0,0) scale(1)",
              transition: tilt.isHovered ? "transform 0.1s ease-out" : "transform 0.6s ease-out"
            }}
            className="absolute inset-0 h-full w-full max-w-none object-cover will-change-transform"
          />

          {/* Interactive Glare overlay tracking mouse */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            style={{
              background: `radial-gradient(circle 350px at ${tilt.glareX}% ${tilt.glareY}%, rgba(244, 240, 255, 0.22) 0%, rgba(244, 240, 255, 0.05) 45%, transparent 80%)`
            }}
          />

          {/* 3D Action Play Badge */}
          <div
            className="absolute bottom-4 right-4 flex items-center gap-2 rounded-full border border-border bg-background/90 px-3.5 py-1.5 backdrop-blur-md transition-all duration-300 group-hover:bg-accent group-hover:text-accent-foreground group-hover:shadow-lg"
            style={{
              transform: tilt.isHovered ? "translateZ(50px) scale(1.05)" : "translateZ(0px) scale(1)"
            }}
          >
            <Sparkles className="h-3.5 w-3.5 text-accent group-hover:text-accent-foreground" />
            <span className="font-mono text-xs font-semibold uppercase tracking-wider">Inspect 3D</span>
          </div>
        </div>

        {/* Footer info floating in 3D */}
        <div
          className="mt-3.5 flex items-baseline justify-between px-1 transition-transform duration-300"
          style={{ transform: tilt.isHovered ? "translateZ(40px)" : "translateZ(0px)" }}
        >
          <h3 className="font-heading text-[length:var(--text-h3)] font-medium tracking-tight text-foreground transition-colors group-hover:text-accent">
            {item.title}
          </h3>
          {item.location && (
            <span className="font-mono text-xs text-muted-foreground">
              {item.location}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

// Interactive 3D Orbit Ring Stage view mode
const Orbit3DStage = ({
  items,
  onInspect
}: {
  items: Project[];
  onInspect: (item: Project) => void;
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [rotY, setRotY] = useState(0);
  const total = items.length;
  const stageRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % total);
    setRotY((prev) => prev - 360 / total);
  };

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
    setRotY((prev) => prev + 360 / total);
  };

  // Mouse tilt on the orbit stage
  const [stageTilt, setStageTilt] = useState({ x: 0, y: 0 });
  const handlePointerMove = (e: MouseEvent<HTMLDivElement>) => {
    if (reduce || !stageRef.current) return;
    const box = stageRef.current.getBoundingClientRect();
    const dx = (e.clientX - box.left) / box.width - 0.5;
    const dy = (e.clientY - box.top) / box.height - 0.5;
    setStageTilt({ x: -dy * 15, y: dx * 25 });
  };

  const handlePointerLeave = () => {
    setStageTilt({ x: 0, y: 0 });
  };

  return (
    <div
      ref={stageRef}
      onMouseMove={handlePointerMove}
      onMouseLeave={handlePointerLeave}
      className="relative flex min-h-[75vh] w-full flex-col items-center justify-center overflow-hidden py-8 [perspective:1400px]"
    >
      {/* Dynamic 3D Orbit Ring */}
      <div
        className="relative flex h-[58vh] w-full items-center justify-center transition-transform duration-700 ease-out [transform-style:preserve-3d]"
        style={{
          transform: `rotateX(${stageTilt.x.toFixed(2)}deg) rotateY(${(rotY + stageTilt.y).toFixed(2)}deg)`
        }}
      >
        {items.map((item, i) => {
          const angle = (i / total) * 360;
          const radius = Math.min(window.innerWidth * 0.35, 420);
          const isActive = i === activeIndex;

          return (
            <div
              key={item.title + i}
              onClick={() => {
                if (isActive) onInspect(item);
                else {
                  setActiveIndex(i);
                  setRotY(-angle);
                }
              }}
              className={cn(
                "absolute cursor-pointer transition-all duration-700 [transform-style:preserve-3d]",
                isActive ? "z-30 scale-105" : "z-10 opacity-70 hover:opacity-100"
              )}
              style={{
                transform: `rotateY(${angle}deg) translateZ(${radius}px)`,
                width: "min(46svh, 320px)"
              }}
            >
              <div
                className={cn(
                  "relative rounded-[var(--radius-card)] border bg-card/85 p-4 backdrop-blur-md transition-all duration-300",
                  isActive ? "border-accent shadow-2xl shadow-accent/20" : "border-border hover:border-accent/50"
                )}
              >
                <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[var(--radius-image)]">
                  <Media src={item.imageSrc} alt={item.imageAlt ?? item.title} className="h-full w-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60" />
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white">
                    <span className="font-mono text-xs uppercase">{item.category}</span>
                    <span className="flex items-center gap-1 rounded-full bg-accent/90 px-2 py-0.5 font-mono text-[10px] text-accent-foreground font-bold">
                      <Sparkles className="h-3 w-3" /> PLAY
                    </span>
                  </div>
                </div>
                <h4 className="mt-3 text-center font-heading text-xl text-foreground">{item.title}</h4>
              </div>
            </div>
          );
        })}
      </div>

      {/* Orbit Controls */}
      <div className="relative z-40 mt-8 flex items-center gap-4">
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Previous photo"
          className="btn-secondary flex h-11 w-11 items-center justify-center rounded-full border border-border p-0 text-foreground transition-all hover:border-accent hover:bg-accent hover:text-accent-foreground"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>

        <span className="font-mono text-sm text-muted-foreground">
          {pad(activeIndex + 1)} / {pad(total)}
        </span>

        <button
          type="button"
          onClick={handleNext}
          aria-label="Next photo"
          className="btn-secondary flex h-11 w-11 items-center justify-center rounded-full border border-border p-0 text-foreground transition-all hover:border-accent hover:bg-accent hover:text-accent-foreground"
        >
          <ArrowRight className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
};

// 3D Photo Playground Modal (Full Interactive Inspection with 3D Orbit, Filters, and Light Source)
const Lightbox3DModal = ({
  item,
  onClose
}: {
  item: Project;
  onClose: () => void;
}) => {
  const [activeFilter, setActiveFilter] = useState<FilterId>("raw");
  const [orbit, setOrbit] = useState({ rotX: 5, rotY: -10, zoom: 1 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0, rotX: 0, rotY: 0 });
  const [spotlightPos, setSpotlightPos] = useState({ x: 50, y: 50 });

  const currentFilter = PHOTO_FILTERS.find((f) => f.id === activeFilter) ?? PHOTO_FILTERS[0];

  const handlePointerDown = (e: MouseEvent<HTMLDivElement>) => {
    setIsDragging(true);
    dragStart.current = {
      x: e.clientX,
      y: e.clientY,
      rotX: orbit.rotX,
      rotY: orbit.rotY
    };
  };

  const handlePointerMove = (e: MouseEvent<HTMLDivElement>) => {
    // Update light position based on mouse position inside playground
    const rect = e.currentTarget.getBoundingClientRect();
    const lx = ((e.clientX - rect.left) / rect.width) * 100;
    const ly = ((e.clientY - rect.top) / rect.height) * 100;
    setSpotlightPos({ x: lx, y: ly });

    if (!isDragging) return;
    const dx = e.clientX - dragStart.current.x;
    const dy = e.clientY - dragStart.current.y;

    setOrbit((prev) => ({
      ...prev,
      rotY: dragStart.current.rotY + dx * 0.4,
      rotX: Math.max(-60, Math.min(60, dragStart.current.rotX - dy * 0.4))
    }));
  };

  const handlePointerUp = () => {
    setIsDragging(false);
  };

  // Keyboard navigation & close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8">
        {/* Backdrop blur overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-background/85 backdrop-blur-xl"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ type: "spring", damping: 25, stiffness: 220 }}
          className="relative z-10 flex h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-[var(--radius-card)] border border-border bg-card/95 shadow-2xl backdrop-blur-2xl"
        >
          {/* Modal Header */}
          <div className="flex items-center justify-between border-b border-border px-6 py-4">
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent/20 text-accent">
                <Rotate3d className="h-4 w-4" />
              </span>
              <div>
                <h3 className="font-heading text-2xl leading-none text-foreground">{item.title}</h3>
                <p className="font-mono text-xs text-muted-foreground mt-0.5">{item.category} • {item.location ?? "Gallery Exhibit"}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="hidden font-mono text-xs text-muted-foreground sm:inline-block">
                ✦ Drag anywhere on frame to spin in 3D
              </span>
              <button
                type="button"
                onClick={onClose}
                className="btn-secondary h-9 w-9 rounded-full p-0 text-foreground hover:bg-destructive hover:text-white"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Modal Main Content (Split 3D Viewport + Interactive Controls) */}
          <div className="grid flex-1 overflow-hidden lg:grid-cols-12">
            {/* Left/Main: Interactive 3D Orbit Viewport */}
            <div
              onMouseDown={handlePointerDown}
              onMouseMove={handlePointerMove}
              onMouseUp={handlePointerUp}
              onMouseLeave={handlePointerUp}
              className={cn(
                "relative flex items-center justify-center overflow-hidden bg-black/60 p-6 lg:col-span-8 [perspective:1200px]",
                isDragging ? "cursor-grabbing" : "cursor-grab"
              )}
            >
              {/* Dynamic 3D Spotlight Effect tracking cursor */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-40 transition-opacity duration-300"
                style={{
                  background: `radial-gradient(circle 500px at ${spotlightPos.x}% ${spotlightPos.y}%, rgba(212, 200, 255, 0.25) 0%, rgba(12, 9, 20, 0.85) 75%)`
                }}
              />

              {/* 3D Photo Card inside Viewport */}
              <div
                className="relative max-h-[62vh] w-full max-w-lg transition-transform duration-100 ease-out [transform-style:preserve-3d]"
                style={{
                  transform: `rotateX(${orbit.rotX}deg) rotateY(${orbit.rotY}deg) scale(${orbit.zoom})`,
                  filter: currentFilter.filterCss
                }}
              >
                <div className="relative overflow-hidden rounded-[var(--radius-image)] border-2 border-border bg-black shadow-2xl shadow-black/80">
                  <Media
                    src={item.imageSrc}
                    alt={item.imageAlt ?? item.title}
                    className="max-h-[58vh] w-full object-contain"
                  />

                  {/* Surface Glass Reflection */}
                  <div
                    className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-white/10 via-transparent to-white/5 opacity-40"
                  />
                </div>
              </div>

              {/* Viewport Overlay Controls */}
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between rounded-xl bg-card/80 p-3 backdrop-blur-md border border-border">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setOrbit((prev) => ({ ...prev, zoom: Math.min(prev.zoom + 0.25, 2.25) }))}
                    className="btn-secondary h-8 px-2.5 text-xs font-mono"
                  >
                    <ZoomIn className="mr-1 h-3.5 w-3.5" /> Zoom In
                  </button>
                  <button
                    type="button"
                    onClick={() => setOrbit({ rotX: 5, rotY: -10, zoom: 1 })}
                    className="btn-secondary h-8 px-2.5 text-xs font-mono"
                  >
                    Reset 3D
                  </button>
                </div>
                <div className="font-mono text-xs text-muted-foreground">
                  3D Tilt: {orbit.rotX.toFixed(0)}° / {orbit.rotY.toFixed(0)}°
                </div>
              </div>
            </div>

            {/* Right Panel: Photo Details & Filter Play Controls */}
            <div className="flex flex-col justify-between border-t border-border bg-card/40 p-6 lg:col-span-4 lg:border-t-0 lg:border-l">
              <div className="space-y-6 overflow-y-auto pr-1">
                {/* Description */}
                <div>
                  <h4 className="font-mono text-xs uppercase tracking-wider text-accent mb-1">Architectural & Print Note</h4>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {item.details ?? "High-definition archival photographic work by Jack Davis. Rendered with calibrated dynamic range for fine-art exhibition."}
                  </p>
                </div>

                {/* Filter Play Selector */}
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <h4 className="flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-foreground">
                      <Sparkles className="h-3.5 w-3.5 text-accent" /> 3D Filter Playground
                    </h4>
                    <span className="font-mono text-[10px] text-muted-foreground">Realtime FX</span>
                  </div>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
                    {PHOTO_FILTERS.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setActiveFilter(f.id)}
                        className={cn(
                          "flex flex-col items-start rounded-xl border p-3 text-left transition-all",
                          activeFilter === f.id
                            ? "border-accent bg-accent/15 text-foreground shadow-md"
                            : "border-border bg-card/60 text-muted-foreground hover:border-accent/40 hover:bg-card/90 hover:text-foreground"
                        )}
                      >
                        <span className="font-mono text-xs font-semibold">{f.name}</span>
                        <span className="text-[11px] leading-tight text-muted-foreground">{f.description}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <div className="mt-6 border-t border-border pt-4">
                <a
                  href="#contact-arch-window"
                  onClick={onClose}
                  className="btn-primary w-full flex items-center justify-center gap-2 rounded-[var(--radius-button)] py-3 font-mono text-xs font-semibold uppercase tracking-wider"
                >
                  <Eye className="h-4 w-4" /> Inquire Print Availability
                </a>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

const Heading = ({
  title,
  label,
  viewMode,
  setViewMode,
  tiltForce,
  setTiltForce,
  activeCategory,
  setActiveCategory,
  categories,
  reduce,
  className
}: {
  title: string;
  label?: string;
  viewMode: ViewMode;
  setViewMode: (v: ViewMode) => void;
  tiltForce: TiltForce;
  setTiltForce: (t: TiltForce) => void;
  activeCategory: string;
  setActiveCategory: (c: string) => void;
  categories: string[];
  reduce: boolean;
  className?: string;
}) => {
  const ref = useRef<HTMLHeadingElement>(null);
  const kit = useKitMotion();
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const shown = reduce || inView;
  const words = title.split(/\s+/).filter(Boolean);

  return (
    <div className={cn("flex flex-col gap-6", className)}>
      {/* Main Title Row */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2
            ref={ref}
            className="text-[length:var(--text-h1)] leading-[var(--heading-leading)] tracking-[var(--heading-tracking)] [font-family:var(--font-heading)] [font-weight:var(--heading-weight)]"
          >
            <p className="sr-only">{title}</p>
            <div aria-hidden="true">
              {words.map((word, index) => (
                <Fragment key={index}>
                  <motion.div
                    initial={reduce ? false : { opacity: 0, y: kit.distance }}
                    animate={shown ? { opacity: 1, y: 0 } : undefined}
                    transition={{ duration: kit.base, ease: kit.ease, delay: index * 0.04 }}
                    className="inline-block pb-[0.08em]"
                  >
                    {word}
                  </motion.div>
                  {index < words.length - 1 ? " " : null}
                </Fragment>
              ))}
            </div>
          </h2>
          {label && (
            <p className="mt-2 flex items-center gap-2 font-mono text-[length:var(--text-small)] text-muted-foreground before:h-3 before:w-2.5 before:shrink-0 before:rounded-t-full before:bg-tint-3 before:content-['']">
              {label.replace(/^\(\s*|\s*\)$/g, "")}
            </p>
          )}
        </div>

        {/* 3D View Mode Switcher Toolbar */}
        <div className="flex flex-wrap items-center gap-2 rounded-[var(--radius-card)] border border-border bg-card/80 p-1.5 backdrop-blur-md">
          <button
            type="button"
            onClick={() => setViewMode("track")}
            className={cn(
              "flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-xs transition-all",
              viewMode === "track"
                ? "bg-accent text-accent-foreground font-semibold shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Compass className="h-3.5 w-3.5" /> 3D Track View
          </button>

          <button
            type="button"
            onClick={() => setViewMode("orbit")}
            className={cn(
              "flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-xs transition-all",
              viewMode === "orbit"
                ? "bg-accent text-accent-foreground font-semibold shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Rotate3d className="h-3.5 w-3.5" /> 3D Orbit Stage
          </button>

          <button
            type="button"
            onClick={() => setViewMode("grid")}
            className={cn(
              "flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-xs transition-all",
              viewMode === "grid"
                ? "bg-accent text-accent-foreground font-semibold shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Grid className="h-3.5 w-3.5" /> 3D Grid
          </button>
        </div>
      </div>

      {/* Filter Tabs & Mouse 3D Force Selector */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-t border-border pt-4">
        {/* Category Filters */}
        <div className="flex flex-wrap items-center gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={cn(
                "rounded-full border px-3 py-1 font-mono text-xs transition-all",
                activeCategory === cat
                  ? "border-accent bg-accent/15 text-foreground font-medium"
                  : "border-border/60 text-muted-foreground hover:border-border hover:text-foreground"
              )}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* 3D Mouse Tilt Sensitivity control */}
        <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground">
          <Sliders className="h-3.5 w-3.5 text-accent" /> 3D Tilt Force:
          {(["mild", "dynamic", "extreme"] as const).map((tf) => (
            <button
              key={tf}
              type="button"
              onClick={() => setTiltForce(tf)}
              className={cn(
                "capitalize underline-offset-4 transition-all",
                tiltForce === tf ? "text-accent underline font-semibold" : "hover:text-foreground"
              )}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

const GalleryArchTrack = ({
  title = "Selected Works.",
  label = "( ©2026 Jack Davis )",
  items = DEFAULT_ITEMS,
  ariaLabel,
  className
}: GalleryArchTrackProps) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const reduce = Boolean(useReducedMotion());
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start start", "end end"] });
  const drift = useTransform(scrollYProgress, (p) => `${-SHIFT + clamp01(p) * 2 * SHIFT}%`);

  const [viewMode, setViewMode] = useState<ViewMode>("track");
  const [tiltForce, setTiltForce] = useState<TiltForce>("dynamic");
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [inspectedItem, setInspectedItem] = useState<Project | null>(null);

  // Extract categories
  const categories = ["All", ...Array.from(new Set(items.map((i) => i.category).filter(Boolean))) as string[]];

  // Filter items
  const filteredItems = activeCategory === "All"
    ? items
    : items.filter((i) => i.category === activeCategory);

  const track = filteredItems.map((item, index) => (
    <Card3D
      key={item.title + index}
      item={item}
      index={index}
      drift={reduce ? undefined : drift}
      tiltForce={tiltForce}
      onInspect={setInspectedItem}
    />
  ));

  return (
    <section
      data-scene
      aria-label={ariaLabel ?? title}
      className={cn("relative bg-background text-foreground py-[var(--section-space)]", className)}
    >
      <div className="mx-auto w-[var(--container)] px-0">
        <Heading
          title={title}
          label={label}
          viewMode={viewMode}
          setViewMode={setViewMode}
          tiltForce={tiltForce}
          setTiltForce={setTiltForce}
          activeCategory={activeCategory}
          setActiveCategory={setActiveCategory}
          categories={categories}
          reduce={reduce}
          className="mb-8"
        />
      </div>

      {/* Main View Port Modes */}
      {viewMode === "track" && (
        <div ref={trackRef}>
          <HorizontalScrollSection
            progress={false}
            trackClassName="mt-4 self-start items-start gap-[clamp(2rem,4vw,4.5rem)] px-[calc((100vw-min(100vw-2*var(--gutter),var(--max-w)))/2)]"
          >
            {track}
          </HorizontalScrollSection>
        </div>
      )}

      {viewMode === "orbit" && (
        <Orbit3DStage items={filteredItems} onInspect={setInspectedItem} />
      )}

      {viewMode === "grid" && (
        <div className="mx-auto w-[var(--container)] px-0">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-2">
            {filteredItems.map((item, idx) => (
              <div key={item.title + idx} className="flex justify-center">
                <Card3D
                  item={item}
                  index={idx}
                  tiltForce={tiltForce}
                  onInspect={setInspectedItem}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3D Playground Lightbox Modal */}
      {inspectedItem && (
        <Lightbox3DModal item={inspectedItem} onClose={() => setInspectedItem(null)} />
      )}
    </section>
  );
};

export default GalleryArchTrack;
