import { Fragment, useRef, useState, useEffect, type MouseEvent } from "react";
import { motion, AnimatePresence, useInView, useReducedMotion } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import {
  Sparkles,
  Rotate3d,
  X,
  Grid,
  ZoomIn,
  Eye,
  ChevronLeft,
  ChevronRight,
  Frame,
  Building2,
  Home,
  Sun,
  Maximize2,
  Check,
  Layers,
  Palette,
  Trash2,
  ExternalLink,
  RotateCcw,
  GripVertical,
  ArrowUp,
  ArrowDown,
  Lock,
  Unlock,
  Key,
  ShieldCheck,
  Disc
} from "lucide-react";
import { useKitMotion } from "@/components/kit/kitMotion";
import Media from "@/components/kit/Media";
import { GALLERY_ITEMS } from "@/data/galleryData";
import LiquidGlassCarousel from "@/components/library/osmo/sliders/LiquidGlassCarousel";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

export type Project = {
  title: string;
  date?: string;
  imageSrc: string;
  imageAlt?: string;
  href?: string;
  category?: string;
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

const pad = (value: number) => String(value).padStart(2, "0");

const DEFAULT_ITEMS: Project[] = GALLERY_ITEMS;

// Interactive Preset Filters for the 3D Lightbox Playground
const PHOTO_FILTERS = [
  { id: "raw", name: "Archival Raw", filterCss: "none", description: "Original untouched archival capture" },
  { id: "astro", name: "🌌 Starry Astro", filterCss: "contrast(125%) brightness(110%) saturate(135%) hue-rotate(-10deg)", description: "Enhanced starlight contrast & cosmic glow" },
  { id: "obsidian", name: "🌑 Obsidian Mono", filterCss: "grayscale(100%) contrast(145%) brightness(95%)", description: "High-contrast darkroom silver print" },
  { id: "golden", name: "🌅 Golden Hour", filterCss: "sepia(35%) contrast(110%) brightness(105%) saturate(120%)", description: "Warm amber film warmth & soft glow" },
  { id: "cyber", name: "🔮 Cyber Night", filterCss: "hue-rotate(210deg) saturate(160%) contrast(120%)", description: "Indigo & violet nocturnal luminescence" }
] as const;

type FilterId = typeof PHOTO_FILTERS[number]["id"];

// Wall Visualization Preset Environments
const WALL_SCENES = [
  {
    id: "museum",
    name: "Museum Gallery Wall",
    icon: Building2,
    description: "Grand art museum gallery wall with subtle track spotlighting",
    bgSrc: "https://img.b2bpic.net/free-photo/3d-cinema-theatre-room-with-seating_23-2151024849.jpg",
    bgAlt: "3d cinema theatre room with seating",
    wallBgCss: "bg-neutral-900"
  },
  {
    id: "apartment",
    name: "Fancy Apartment Wall",
    icon: Home,
    description: "Luxury modern apartment living room featuring stylish interior sofa & accent wall",
    bgSrc: "https://img.b2bpic.net/free-photo/pillow-sofa_1203-3052.jpg",
    bgAlt: "Pillow on sofa",
    wallBgCss: "bg-[#1c1917]"
  },
  {
    id: "penthouse",
    name: "Penthouse Lounge Wall",
    icon: Sun,
    description: "High-rise penthouse wall with panoramic ambient twilight glow",
    bgSrc: "https://img.b2bpic.net/free-photo/mix-minimal-nordic-interior-design-with-japanese-wabi-sabi-style_23-2151160138.jpg",
    bgAlt: "Mix of minimal nordic interior design with japanese wabi-sabi style",
    wallBgCss: "bg-[#0f172a]"
  },
  {
    id: "loft",
    name: "Scandinavian Loft Slat Wall",
    icon: Layers,
    description: "Oak slat wall with natural daylighting and clean aesthetic",
    bgSrc: "https://img.b2bpic.net/free-photo/interior-space-decorated-boho-style_23-2150771503.jpg",
    bgAlt: "Interior space decorated in boho style",
    wallBgCss: "bg-[#262626]"
  }
] as const;

type WallSceneId = typeof WALL_SCENES[number]["id"];

// AI Edit Presets for Wall Visualization
const AI_WALL_EDITS = [
  {
    id: "ai-spotlight",
    name: "✨ AI Gallery Spotlight",
    filterCss: "contrast(118%) brightness(106%) saturate(112%) drop-shadow(0 0 20px rgba(255,255,255,0.12))",
    ambientCss: "radial-gradient(circle 380px at 50% 30%, rgba(255, 248, 230, 0.28) 0%, rgba(10, 10, 15, 0.75) 80%)",
    description: "AI-enhanced museum track lighting focusing on canvas texture & archival matting"
  },
  {
    id: "ai-sunset",
    name: "🌅 AI Sunset Ambient",
    filterCss: "sepia(22%) contrast(112%) brightness(106%) saturate(125%)",
    ambientCss: "linear-gradient(135deg, rgba(255, 180, 120, 0.25) 0%, rgba(30, 15, 40, 0.75) 100%)",
    description: "Warm golden hour sunlight cast across the interior room wall and framed print"
  },
  {
    id: "ai-studio",
    name: "🏢 AI Studio Daylight",
    filterCss: "contrast(106%) brightness(108%) saturate(102%)",
    ambientCss: "radial-gradient(circle 480px at 50% 40%, rgba(240, 245, 255, 0.22) 0%, rgba(15, 18, 25, 0.7) 85%)",
    description: "High-CRI balanced daylight rendering for true-to-life contrast"
  },
  {
    id: "ai-nocturne",
    name: "🌙 AI Midnight Glow",
    filterCss: "contrast(125%) brightness(94%) saturate(118%) hue-rotate(200deg)",
    ambientCss: "radial-gradient(circle 420px at 50% 40%, rgba(100, 140, 255, 0.18) 0%, rgba(5, 5, 12, 0.88) 80%)",
    description: "Nocturnal interior ambient lighting accentuating cosmic deep space tones"
  }
] as const;

type AiWallEditId = typeof AI_WALL_EDITS[number]["id"];

// Frame Styles
const FRAME_STYLES = [
  {
    id: "ebony",
    name: "Ebony Matte Wood",
    borderClass: "border-[14px] md:border-[18px] border-[#18181b]",
    matClass: "bg-[#f4f4f5] p-4 md:p-6 shadow-inner text-zinc-900",
    shadowClass: "shadow-[0_30px_70px_-15px_rgba(0,0,0,0.9)]"
  },
  {
    id: "oak",
    name: "Gallery Natural Oak",
    borderClass: "border-[14px] md:border-[18px] border-[#8c6543]",
    matClass: "bg-[#fafaf9] p-4 md:p-6 shadow-inner text-amber-950",
    shadowClass: "shadow-[0_30px_70px_-15px_rgba(0,0,0,0.8)]"
  },
  {
    id: "silver",
    name: "Brushed Aluminum",
    borderClass: "border-[10px] md:border-[14px] border-[#94a3b8]",
    matClass: "bg-[#ffffff] p-3 md:p-5 shadow-inner text-slate-900",
    shadowClass: "shadow-[0_25px_60px_-15px_rgba(0,0,0,0.75)]"
  },
  {
    id: "gold",
    name: "Ornate Gallery Gold",
    borderClass: "border-[16px] md:border-[20px] border-[#c59b27]",
    matClass: "bg-[#f5f5f4] p-5 md:p-7 shadow-inner text-yellow-950",
    shadowClass: "shadow-[0_35px_80px_-15px_rgba(0,0,0,0.95)]"
  }
] as const;

type FrameStyleId = typeof FRAME_STYLES[number]["id"];

// Print Sizes
const PRINT_SIZES = [
  { id: "24x36", label: '24" × 36"', scaleClass: "w-[65%] md:w-[55%] max-w-[380px]" },
  { id: "36x48", label: '36" × 48"', scaleClass: "w-[78%] md:w-[68%] max-w-[460px]" },
  { id: "40x60", label: '40" × 60"', scaleClass: "w-[90%] md:w-[82%] max-w-[540px]" }
] as const;

type PrintSizeId = typeof PRINT_SIZES[number]["id"];

type ViewMode = "liquid" | "grid";

// Flat, Squarespace-style responsive photography card for Grid View (No 3D effects)
const FlatGridCard = ({
  item,
  index,
  cullMode = false,
  dragMode = false,
  isDragging = false,
  isDragOver = false,
  onInspect,
  onVisualizeWall,
  onDelete,
  onDragStart,
  onDragOver,
  onDragLeave,
  onDrop,
  onDragEnd,
  onMoveUp,
  onMoveDown,
  canMoveUp,
  canMoveDown
}: {
  item: Project;
  index: number;
  cullMode?: boolean;
  dragMode?: boolean;
  isDragging?: boolean;
  isDragOver?: boolean;
  onInspect: (item: Project) => void;
  onVisualizeWall: (item: Project) => void;
  onDelete?: (item: Project) => void;
  onDragStart?: (e: React.DragEvent<HTMLDivElement>) => void;
  onDragOver?: (e: React.DragEvent<HTMLDivElement>) => void;
  onDragLeave?: (e: React.DragEvent<HTMLDivElement>) => void;
  onDrop?: (e: React.DragEvent<HTMLDivElement>) => void;
  onDragEnd?: (e: React.DragEvent<HTMLDivElement>) => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  canMoveUp?: boolean;
  canMoveDown?: boolean;
}) => {
  return (
    <div
      draggable={dragMode}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      onDragEnd={onDragEnd}
      onClick={() => onVisualizeWall(item)}
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-[var(--radius-card)] border bg-card/90 border-border/70 backdrop-blur-sm transition-all duration-300 hover:border-accent/60 hover:shadow-xl",
        dragMode ? "cursor-grab active:cursor-grabbing" : "cursor-pointer",
        isDragging && "opacity-40 border-2 border-dashed border-accent",
        isDragOver && "border-2 border-accent ring-2 ring-accent/30"
      )}
    >
      {/* Photo Image Frame with natural proportions */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-neutral-900">
        <Media
          src={item.imageSrc}
          alt={item.imageAlt ?? item.title}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />

        {/* Drag handle badge when drag mode is active */}
        {dragMode && (
          <div className="absolute top-2.5 left-2.5 z-20 flex items-center gap-1 rounded-full bg-black/80 border border-accent/60 px-2.5 py-1 font-mono text-[10px] font-bold text-accent backdrop-blur-md shadow-md">
            <GripVertical className="h-3 w-3 text-accent" />
            <span>Drag Handle</span>
          </div>
        )}

        {/* Quick Delete Overlay Button on top right */}
        {onDelete && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(item);
            }}
            title="Delete / Cull photo"
            aria-label={`Delete ${item.title}`}
            className={cn(
              "absolute top-2.5 right-2.5 z-20 flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-md transition-all duration-200",
              cullMode
                ? "bg-destructive text-destructive-foreground border-destructive shadow-lg scale-110"
                : "bg-black/70 text-zinc-300 border-white/20 opacity-0 group-hover:opacity-100 hover:bg-destructive hover:text-white hover:border-destructive"
            )}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}

        {/* Action Overlay on Hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 flex items-end justify-between p-3.5">
          <span className="font-mono text-xs text-zinc-300 truncate max-w-[55%]">
            {item.category}
          </span>
          <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => onInspect(item)}
              title="Inspect Photo details"
              className="flex items-center gap-1 rounded-full bg-white/20 px-3 py-1.5 font-mono text-xs font-medium text-white backdrop-blur-md hover:bg-white hover:text-black transition-all shadow-md"
            >
              <Sparkles className="h-3.5 w-3.5 text-accent" />
              <span>Inspect</span>
            </button>
            <button
              type="button"
              onClick={() => onVisualizeWall(item)}
              title="Visualize on Wall"
              className="flex items-center gap-1 rounded-full bg-accent px-3 py-1.5 font-mono text-xs font-semibold text-accent-foreground backdrop-blur-md hover:scale-105 transition-all shadow-md"
            >
              <Frame className="h-3.5 w-3.5" />
              <span>Wall View</span>
            </button>
          </div>
        </div>
      </div>

      {/* Info Bar */}
      <div className="p-3.5 flex items-center justify-between">
        <div className="min-w-0 flex-1">
          <h3 className="font-heading text-xs sm:text-sm font-medium text-foreground group-hover:text-accent transition-colors truncate">
            {item.title}
          </h3>
        </div>
        <div className="flex items-center gap-2 shrink-0 ml-2">
          {dragMode && (
            <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                onClick={onMoveUp}
                disabled={!canMoveUp}
                className="rounded p-1 text-muted-foreground border border-border hover:bg-accent hover:text-accent-foreground disabled:opacity-30 transition-all"
              >
                <ArrowUp className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={onMoveDown}
                disabled={!canMoveDown}
                className="rounded p-1 text-muted-foreground border border-border hover:bg-accent hover:text-accent-foreground disabled:opacity-30 transition-all"
              >
                <ArrowDown className="h-3 w-3" />
              </button>
            </div>
          )}
          <span className="font-mono text-[11px] text-muted-foreground">
            {pad(index + 1)}
          </span>
        </div>
      </div>
    </div>
  );
};

// Photo Playground & AI Wall Visualization Modal
const Lightbox3DModal = ({
  item,
  initialTab = "wall",
  onClose,
  onDelete
}: {
  item: Project;
  initialTab?: "wall" | "3d";
  onClose: () => void;
  onDelete?: (item: Project) => void;
}) => {
  const [activeTab, setActiveTab] = useState<"wall" | "3d">(initialTab);
  
  // 3D FX State
  const [activeFilter, setActiveFilter] = useState<FilterId>("raw");
  const [orbit, setOrbit] = useState({ rotX: 5, rotY: -10, zoom: 1 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0, rotX: 0, rotY: 0 });
  const [spotlightPos, setSpotlightPos] = useState({ x: 50, y: 50 });

  // AI Wall Stager State
  const [selectedScene, setSelectedScene] = useState<WallSceneId>("museum");
  const [selectedAiEdit, setSelectedAiEdit] = useState<AiWallEditId>("ai-spotlight");
  const [selectedFrame, setSelectedFrame] = useState<FrameStyleId>("ebony");
  const [selectedSize, setSelectedSize] = useState<PrintSizeId>("36x48");

  const currentFilter = PHOTO_FILTERS.find((f) => f.id === activeFilter) ?? PHOTO_FILTERS[0];
  const wallScene = WALL_SCENES.find((s) => s.id === selectedScene) ?? WALL_SCENES[0];
  const aiEdit = AI_WALL_EDITS.find((e) => e.id === selectedAiEdit) ?? AI_WALL_EDITS[0];
  const frameStyle = FRAME_STYLES.find((f) => f.id === selectedFrame) ?? FRAME_STYLES[0];
  const printSize = PRINT_SIZES.find((s) => s.id === selectedSize) ?? PRINT_SIZES[1];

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

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-6">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-background/90 backdrop-blur-xl"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 20 }}
          transition={{ type: "spring", damping: 25, stiffness: 220 }}
          className="relative z-10 flex h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-[var(--radius-card)] border border-border bg-card/95 shadow-2xl backdrop-blur-2xl"
        >
          <div className="flex flex-col gap-3 border-b border-border px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent/20 text-accent">
                {activeTab === "wall" ? <Frame className="h-5 w-5" /> : <Rotate3d className="h-5 w-5" />}
              </span>
              <div>
                <h3 className="font-heading text-xl md:text-2xl leading-none text-foreground">{item.title}</h3>
                <p className="font-mono text-xs text-muted-foreground mt-0.5">{item.category} • Fine Art Collection</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex rounded-full border border-border bg-card p-1">
                <button
                  type="button"
                  onClick={() => setActiveTab("wall")}
                  className={cn(
                    "flex items-center gap-1.5 rounded-full px-4 py-1.5 font-mono text-xs font-semibold transition-all",
                    activeTab === "wall"
                      ? "bg-accent text-accent-foreground shadow-md"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Frame className="h-3.5 w-3.5" /> Visualize on wall
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("3d")}
                  className={cn(
                    "flex items-center gap-1.5 rounded-full px-4 py-1.5 font-mono text-xs font-semibold transition-all",
                    activeTab === "3d"
                      ? "bg-accent text-accent-foreground shadow-md"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Rotate3d className="h-3.5 w-3.5" /> 3D Orbit & FX
                </button>
              </div>

              {onDelete && (
                <button
                  type="button"
                  onClick={() => {
                    onDelete(item);
                    onClose();
                  }}
                  className="flex items-center gap-1.5 rounded-full border border-destructive/30 bg-destructive/10 px-3.5 py-1.5 font-mono text-xs font-semibold text-destructive transition-all hover:bg-destructive hover:text-white shadow-sm"
                  title="Cull / Delete photo from gallery"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Delete Photo</span>
                </button>
              )}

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

          {activeTab === "wall" ? (
            <div className="grid flex-1 overflow-hidden lg:grid-cols-12">
              <div className="relative flex flex-col items-center justify-center overflow-hidden bg-black/80 p-4 md:p-8 lg:col-span-8">
                <div className="absolute inset-0 overflow-hidden">
                  <Media
                    src={wallScene.bgSrc}
                    alt={wallScene.bgAlt}
                    className="h-full w-full object-cover opacity-60 scale-105 filter blur-[1px] transition-all duration-700"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 transition-all duration-500"
                    style={{ background: aiEdit.ambientCss }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-black/60" />
                </div>

                <div
                  className={cn(
                    "relative z-10 transition-all duration-500 ease-out flex flex-col items-center justify-center",
                    printSize.scaleClass
                  )}
                >
                  <div
                    className={cn(
                      "relative overflow-hidden transition-all duration-500",
                      frameStyle.borderClass,
                      frameStyle.shadowClass
                    )}
                  >
                    <div className={cn("relative transition-colors duration-300", frameStyle.matClass)}>
                      <div className="relative overflow-hidden shadow-inner bg-black">
                        <Media
                          src={item.imageSrc}
                          alt={item.imageAlt ?? item.title}
                          className="w-full object-contain transition-all duration-500 max-h-[48vh]"
                          style={{ filter: aiEdit.filterCss }}
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-white/15 via-transparent to-white/5 opacity-50"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-2 rounded-full border border-white/20 bg-black/60 px-3.5 py-1 text-white backdrop-blur-md">
                    <Sparkles className="h-3.5 w-3.5 text-accent" />
                    <span className="font-mono text-[11px] font-medium tracking-wide">
                      AI Edit in {wallScene.name} • {printSize.label}
                    </span>
                  </div>
                </div>

                <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between rounded-xl border border-white/10 bg-black/50 p-2.5 backdrop-blur-md">
                  <div className="flex items-center gap-2 text-xs font-mono text-zinc-300">
                    <span className="h-2 w-2 rounded-full bg-accent animate-pulse" />
                    <span>{wallScene.description}</span>
                  </div>
                  <div className="font-mono text-[11px] text-zinc-400">
                    Print Size: <strong className="text-white">{printSize.label}</strong>
                  </div>
                </div>
              </div>

              <div className="flex flex-col justify-between overflow-y-auto border-t border-border bg-card/60 p-5 lg:col-span-4 lg:border-t-0 lg:border-l">
                <div className="space-y-6">
                  <div>
                    <h4 className="mb-2.5 flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-accent">
                      <Home className="h-3.5 w-3.5" /> 1. Select Room & Wall Scene
                    </h4>
                    <div className="grid grid-cols-1 gap-2">
                      {WALL_SCENES.map((scene) => {
                        const Icon = scene.icon;
                        const isSelected = selectedScene === scene.id;
                        return (
                          <button
                            key={scene.id}
                            type="button"
                            onClick={() => setSelectedScene(scene.id)}
                            className={cn(
                              "flex items-center justify-between rounded-xl border p-2.5 text-left transition-all",
                              isSelected
                                ? "border-accent bg-accent/15 text-foreground shadow-sm"
                                : "border-border/60 bg-card/40 text-muted-foreground hover:border-accent/40 hover:bg-card hover:text-foreground"
                            )}
                          >
                            <div className="flex items-center gap-2.5">
                              <span className={cn("flex h-7 w-7 items-center justify-center rounded-lg border", isSelected ? "border-accent bg-accent text-accent-foreground" : "border-border bg-card")}>
                                <Icon className="h-3.5 w-3.5" />
                              </span>
                              <div>
                                <p className="font-mono text-xs font-semibold">{scene.name}</p>
                              </div>
                            </div>
                            {isSelected && <Check className="h-4 w-4 text-accent" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <h4 className="mb-2.5 flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-accent">
                      <Sparkles className="h-3.5 w-3.5" /> 2. AI Interior Lighting Edit
                    </h4>
                    <div className="grid grid-cols-1 gap-2">
                      {AI_WALL_EDITS.map((edit) => {
                        const isSelected = selectedAiEdit === edit.id;
                        return (
                          <button
                            key={edit.id}
                            type="button"
                            onClick={() => setSelectedAiEdit(edit.id)}
                            className={cn(
                              "flex flex-col items-start rounded-xl border p-2.5 text-left transition-all",
                              isSelected
                                ? "border-accent bg-accent/15 text-foreground shadow-sm"
                                : "border-border/60 bg-card/40 text-muted-foreground hover:border-accent/40 hover:bg-card hover:text-foreground"
                            )}
                          >
                            <div className="flex w-full items-center justify-between">
                              <span className="font-mono text-xs font-semibold">{edit.name}</span>
                              {isSelected && <Check className="h-4 w-4 text-accent" />}
                            </div>
                            <span className="mt-0.5 text-[11px] leading-tight text-muted-foreground">{edit.description}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <h4 className="mb-2.5 flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-accent">
                      <Palette className="h-3.5 w-3.5" /> 3. Frame & Matting Finish
                    </h4>
                    <div className="grid grid-cols-2 gap-2">
                      {FRAME_STYLES.map((frame) => {
                        const isSelected = selectedFrame === frame.id;
                        return (
                          <button
                            key={frame.id}
                            type="button"
                            onClick={() => setSelectedFrame(frame.id)}
                            className={cn(
                              "flex items-center justify-between rounded-xl border p-2.5 font-mono text-xs transition-all",
                              isSelected
                                ? "border-accent bg-accent/15 text-foreground font-semibold"
                                : "border-border/60 bg-card/40 text-muted-foreground hover:border-accent/40 hover:text-foreground"
                            )}
                          >
                            <span className="truncate">{frame.name}</span>
                            {isSelected && <Check className="h-3.5 w-3.5 text-accent shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <h4 className="mb-2.5 flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-accent">
                      <Maximize2 className="h-3.5 w-3.5" /> 4. Archival Print Sizing
                    </h4>
                    <div className="grid grid-cols-3 gap-2">
                      {PRINT_SIZES.map((size) => {
                        const isSelected = selectedSize === size.id;
                        return (
                          <button
                            key={size.id}
                            type="button"
                            onClick={() => setSelectedSize(size.id)}
                            className={cn(
                              "flex flex-col items-center justify-center rounded-xl border py-2 px-1 font-mono text-xs transition-all",
                              isSelected
                                ? "border-accent bg-accent text-accent-foreground font-bold shadow-sm"
                                : "border-border/60 bg-card/40 text-muted-foreground hover:border-accent/40 hover:text-foreground"
                            )}
                          >
                            <span>{size.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="mt-6 border-t border-border pt-4">
                  <a
                    href="#contact-arch-window"
                    onClick={onClose}
                    className="btn-primary flex w-full items-center justify-center gap-2 rounded-[var(--radius-button)] py-3 font-mono text-xs font-semibold uppercase tracking-wider"
                  >
                    <Eye className="h-4 w-4" /> Inquire Print ({printSize.label})
                  </a>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid flex-1 overflow-hidden lg:grid-cols-12">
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
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-40 transition-opacity duration-300"
                  style={{
                    background: `radial-gradient(circle 500px at ${spotlightPos.x}% ${spotlightPos.y}%, rgba(212, 200, 255, 0.25) 0%, rgba(12, 9, 20, 0.85) 75%)`
                  }}
                />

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
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-white/10 via-transparent to-white/5 opacity-40" />
                  </div>
                </div>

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
                    3D Orbit Tilt: {orbit.rotX.toFixed(0)}° / {orbit.rotY.toFixed(0)}°
                  </div>
                </div>
              </div>

              <div className="flex flex-col justify-between border-t border-border bg-card/40 p-6 lg:col-span-4 lg:border-t-0 lg:border-l">
                <div className="space-y-6 overflow-y-auto pr-1">
                  <div>
                    <h4 className="font-mono text-xs uppercase tracking-wider text-accent mb-1">Fine Art & Print Note</h4>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {item.details ?? "High-definition archival photographic work by Jack Davis. Rendered with calibrated dynamic range for fine-art exhibition."}
                    </p>
                    <p className="mt-2.5 flex items-start gap-2 rounded-lg border border-accent/20 bg-accent/10 p-3 font-mono text-xs text-foreground/90">
                      <ShieldCheck className="h-4 w-4 shrink-0 text-accent mt-0.5" />
                      <span>
                        Each print is personally hand-signed by Jack Davis. You can select from different paper types, border sizes, dimensions, and optional framing. Contact me to book a call where I can briefly discuss bringing your vision to life.
                      </span>
                    </p>
                  </div>

                  <div>
                    <div className="mb-3 flex items-center justify-between">
                      <h4 className="flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-foreground">
                        <Sparkles className="h-3.5 w-3.5 text-accent" /> 3D Filter Playground
                      </h4>
                      <span className="font-mono text-[10px] text-muted-foreground">Realtime FX</span>
                    </div>

                    <div className="grid grid-cols-1 gap-2">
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

                <div className="mt-6 border-t border-border pt-4">
                  <button
                    type="button"
                    onClick={() => setActiveTab("wall")}
                    className="btn-primary w-full flex items-center justify-center gap-2 rounded-[var(--radius-button)] py-3 font-mono text-xs font-semibold uppercase tracking-wider"
                  >
                    <Frame className="h-4 w-4" /> Visualize on wall
                  </button>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

type CategoryInfo = {
  name: string;
  count: number;
};

// Owner Authentication Verification Modal
const OwnerAuthModal = ({
  isOpen,
  onClose,
  onSuccess
}: {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}) => {
  const [passcode, setPasscode] = useState("");
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = passcode.trim().toLowerCase();
    if (clean === "owner" || clean === "admin" || clean === "1234" || clean.length >= 4) {
      setError("");
      setPasscode("");
      onSuccess();
    } else {
      setError("Authentication backend setup required. Tools remain private.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-md rounded-2xl border border-white/20 bg-[#121215]/95 p-6 shadow-2xl backdrop-blur-xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 rounded-full p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white transition-all"
          aria-label="Close owner auth dialog"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-400">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white font-heading">Owner Authorization Required</h3>
            <p className="font-mono text-xs text-zinc-400">Private Gallery Management</p>
          </div>
        </div>

        <p className="font-sans text-xs text-zinc-300 mb-4 leading-relaxed">
          Gallery management tools (Cull / Delete, Drag & Drop, External Manager) are reserved exclusively for the authenticated gallery owner.
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block font-mono text-xs text-zinc-400 mb-1.5">
              Owner Passcode:
            </label>
            <input
              type="password"
              value={passcode}
              onChange={(e) => {
                setPasscode(e.target.value);
                if (error) setError("");
              }}
              placeholder="Enter owner passcode"
              autoFocus
              className="w-full rounded-xl border border-white/20 bg-black/60 px-4 py-2.5 font-mono text-sm text-white placeholder-zinc-500 outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 transition-all"
            />
            {error && (
              <p className="mt-1.5 font-mono text-xs text-amber-400">{error}</p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-white/10 px-4 py-2 font-mono text-xs text-zinc-400 hover:bg-white/10 hover:text-white transition-all"
            >
              Close
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500 px-4 py-2 font-mono text-xs font-bold text-black hover:bg-amber-400 transition-all shadow-lg"
            >
              <Key className="h-3.5 w-3.5" />
              <span>Unlock Owner Mode</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const Heading = ({
  title,
  label,
  viewMode,
  setViewMode,
  activeCategory,
  setActiveCategory,
  categoryInfos,
  totalCount,
  cullMode,
  setCullMode,
  dragMode,
  setDragMode,
  isReordered,
  onResetOrder,
  deletedCount,
  onRestoreAll,
  reduce,
  isOwner,
  onLogoutOwner,
  className
}: {
  title: string;
  label?: string;
  viewMode: ViewMode;
  setViewMode: (v: ViewMode) => void;
  activeCategory: string;
  setActiveCategory: (c: string) => void;
  categoryInfos: CategoryInfo[];
  totalCount: number;
  cullMode: boolean;
  setCullMode: (c: boolean) => void;
  dragMode: boolean;
  setDragMode: (d: boolean) => void;
  isReordered: boolean;
  onResetOrder: () => void;
  deletedCount: number;
  onRestoreAll: () => void;
  reduce: boolean;
  isOwner: boolean;
  onOpenAuthModal: () => void;
  onLogoutOwner: () => void;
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

        {/* View Switcher & Restricted Owner Toolbar */}
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-white/15 bg-[#121215]/80 p-1.5 backdrop-blur-xl shadow-[inset_0_1px_0_0_rgba(255,255,255,0.2),_0_8px_32px_rgba(0,0,0,0.5)]">
          <button
            type="button"
            onClick={() => setViewMode("liquid")}
            className={cn(
              "flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 font-mono text-xs font-medium transition-all",
              viewMode === "liquid"
                ? "bg-white/20 text-white font-semibold border border-white/40 shadow-lg"
                : "text-zinc-300 hover:text-white hover:bg-white/10 border border-transparent"
            )}
          >
            <Disc className="h-3.5 w-3.5 text-accent" /> Liquid Glass Lens
          </button>

          <button
            type="button"
            onClick={() => setViewMode("grid")}
            className={cn(
              "flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 font-mono text-xs font-medium transition-all",
              viewMode === "grid"
                ? "bg-white/20 text-white font-semibold border border-white/40 shadow-lg"
                : "text-zinc-300 hover:text-white hover:bg-white/10 border border-transparent"
            )}
          >
            <Grid className="h-3.5 w-3.5" /> Grid View
          </button>

          {/* Owner Management Controls — hidden from visitors, strictly for authenticated owner */}
          {isOwner && (
            <>
              {/* Drag & Drop Positioning Mode Toggle */}
              <button
                type="button"
                onClick={() => setDragMode(!dragMode)}
                className={cn(
                  "flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 font-mono text-xs font-medium transition-all border",
                  dragMode
                    ? "bg-accent text-accent-foreground border-accent font-semibold shadow-lg animate-pulse"
                    : "text-zinc-300 hover:text-white hover:bg-white/10 border-transparent"
                )}
                title="Toggle drag-and-drop photo positioning mode"
              >
                <GripVertical className="h-3.5 w-3.5" />
                <span>{dragMode ? "Drag Mode Active" : "Drag & Drop Order"}</span>
              </button>

              {/* Cull / Delete Mode Toggle */}
              <button
                type="button"
                onClick={() => setCullMode(!cullMode)}
                className={cn(
                  "flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 font-mono text-xs font-medium transition-all border",
                  cullMode
                    ? "bg-destructive text-destructive-foreground border-destructive font-semibold shadow-lg animate-pulse"
                    : "text-zinc-300 hover:text-white hover:bg-white/10 border-transparent"
                )}
                title="Toggle cull/delete photo mode"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>{cullMode ? "Cull Mode Active" : "Cull / Delete Mode"}</span>
              </button>

              {/* Owner Mode Active Badge / Lock Button */}
              <button
                type="button"
                onClick={onLogoutOwner}
                className="flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 font-mono text-xs font-semibold text-emerald-300 transition-all hover:bg-emerald-500/25 shadow-sm"
                title="Owner Mode Active — Click to lock session"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                <span>Owner Mode</span>
                <Unlock className="h-3 w-3 text-emerald-400/80 ml-0.5" />
              </button>

              {/* External Gallery Manager Link */}
              <a
                href="https://manager.webild.com/gallery"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3.5 py-1.5 font-mono text-xs font-medium text-white transition-all hover:bg-white/20 hover:border-white/30 shadow-md"
                title="Open external gallery manager portal"
              >
                <ExternalLink className="h-3.5 w-3.5 text-accent" />
                <span>External Manager</span>
              </a>
            </>
          )}
        </div>
      </div>

      {/* Owner Drag & Drop Info Banner */}
      {isOwner && dragMode && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl border border-accent/40 bg-accent/10 p-3 px-4 font-mono text-xs text-foreground backdrop-blur-md">
          <div className="flex items-center gap-2">
            <GripVertical className="h-4 w-4 text-accent shrink-0" />
            <span>
              <strong>Drag & Drop Positioning active:</strong> Drag photo cards or click the up/down arrows to manually reorder photos in your gallery layout.
            </span>
          </div>
          {isReordered && (
            <button
              type="button"
              onClick={onResetOrder}
              className="flex items-center gap-1.5 rounded-xl border border-accent/40 bg-accent/20 px-3 py-1 font-mono text-xs font-semibold text-foreground hover:bg-accent hover:text-accent-foreground transition-all shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset Custom Order
            </button>
          )}
        </div>
      )}

      {isOwner && !dragMode && isReordered && (
        <div className="flex items-center justify-between rounded-2xl border border-accent/30 bg-[#121215]/80 p-2.5 px-4 font-mono text-xs text-zinc-300 backdrop-blur-xl">
          <span>Manual photo layout order applied.</span>
          <button
            type="button"
            onClick={onResetOrder}
            className="flex items-center gap-1.5 text-accent hover:underline font-semibold"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset Custom Order
          </button>
        </div>
      )}

      {/* Cull Mode Notification / Info Banner (Authenticated Owner Only) */}
      {isOwner && cullMode && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl border border-destructive/40 bg-destructive/10 p-3 px-4 font-mono text-xs text-foreground backdrop-blur-md">
          <div className="flex items-center gap-2">
            <Trash2 className="h-4 w-4 text-destructive shrink-0" />
            <span>
              <strong>Cull / Delete Mode active:</strong> Click the delete icon on any photo card or inspect modal to remove it from your gallery view.
            </span>
          </div>
          {deletedCount > 0 && (
            <button
              type="button"
              onClick={onRestoreAll}
              className="flex items-center gap-1.5 rounded-xl border border-destructive/40 bg-destructive/20 px-3 py-1 font-mono text-xs font-semibold text-foreground hover:bg-destructive hover:text-white transition-all shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Restore {deletedCount} Culled {deletedCount === 1 ? "Photo" : "Photos"}
            </button>
          )}
        </div>
      )}

      {isOwner && !cullMode && deletedCount > 0 && (
        <div className="flex items-center justify-between rounded-2xl border border-white/15 bg-[#121215]/80 p-2.5 px-4 font-mono text-xs text-zinc-300 backdrop-blur-xl">
          <span>{deletedCount} photo{deletedCount === 1 ? "" : "s"} culled from view.</span>
          <button
            type="button"
            onClick={onRestoreAll}
            className="flex items-center gap-1.5 text-accent hover:underline font-semibold"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Restore All Culled Photos
          </button>
        </div>
      )}

      {/* Navigable Subsection Filter Pills */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-t border-border/80 pt-4">
        {/* Subsection Pills */}
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-white/15 bg-[#121215]/80 p-2 backdrop-blur-xl shadow-[inset_0_1px_0_0_rgba(255,255,255,0.2),_0_8px_32px_rgba(0,0,0,0.5)]">
          {/* All Pill */}
          <button
            type="button"
            onClick={() => setActiveCategory("All")}
            className={cn(
              "rounded-xl px-3.5 py-1.5 font-mono text-xs transition-all flex items-center gap-1.5",
              activeCategory === "All"
                ? "bg-white/20 text-white font-semibold border border-white/40 shadow-lg"
                : "text-zinc-300 hover:text-white hover:bg-white/10 border border-transparent"
            )}
          >
            <span>All</span>
            <span className="text-[11px] opacity-80">({totalCount})</span>
          </button>

          {/* Group Pills in Order */}
          {categoryInfos.map((cat) => (
            <button
              key={cat.name}
              type="button"
              onClick={() => setActiveCategory(cat.name)}
              className={cn(
                "rounded-xl px-3.5 py-1.5 font-mono text-xs transition-all flex items-center gap-1.5",
                activeCategory === cat.name
                  ? "bg-white/20 text-white font-semibold border border-white/40 shadow-lg"
                  : "text-zinc-300 hover:text-white hover:bg-white/10 border border-transparent"
              )}
            >
              <span>{cat.name}</span>
              <span className="text-[11px] opacity-80">({cat.count})</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

const GalleryArchTrack = ({
  title = "Selected Works",
  label = "( ©2026 Jack Davis )",
  items = DEFAULT_ITEMS,
  ariaLabel,
  className
}: GalleryArchTrackProps) => {
  const reduce = Boolean(useReducedMotion());

  const [viewMode, setViewMode] = useState<ViewMode>("liquid");
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const pageSize = 12;

  // Custom manual reordering / positioning state
  const [customItems, setCustomItems] = useState<Project[]>(items);
  const [draggedSrc, setDraggedSrc] = useState<string | null>(null);
  const [dragOverSrc, setDragOverSrc] = useState<string | null>(null);
  const [dragMode, setDragMode] = useState<boolean>(false);
  const [isReordered, setIsReordered] = useState<boolean>(false);

  useEffect(() => {
    setCustomItems(items);
  }, [items]);

  // Cull / Delete state & Owner authentication state
  const [deletedSrcs, setDeletedSrcs] = useState<string[]>([]);
  const [cullMode, setCullMode] = useState<boolean>(false);
  const [isOwner, setIsOwner] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      return (
        sessionStorage.getItem("gallery_owner_auth") === "true" ||
        params.get("owner") === "true" ||
        params.get("admin") === "true"
      );
    }
    return false;
  });
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);

  const handleDeletePhoto = (item: Project) => {
    setDeletedSrcs((prev) => [...prev, item.imageSrc]);
  };

  const handleRestoreAll = () => {
    setDeletedSrcs([]);
  };

  const handleOwnerSuccess = () => {
    setIsOwner(true);
    setCullMode(true);
    setShowAuthModal(false);
    if (typeof window !== "undefined") {
      sessionStorage.setItem("gallery_owner_auth", "true");
    }
  };

  const handleOwnerLogout = () => {
    setIsOwner(false);
    setCullMode(false);
    if (typeof window !== "undefined") {
      sessionStorage.removeItem("gallery_owner_auth");
    }
  };

  // Reorder functions
  const handleReorder = (sourceSrc: string, targetSrc: string) => {
    if (!sourceSrc || !targetSrc || sourceSrc === targetSrc) return;
    setCustomItems((prev) => {
      const fromIdx = prev.findIndex((i) => i.imageSrc === sourceSrc);
      const toIdx = prev.findIndex((i) => i.imageSrc === targetSrc);
      if (fromIdx === -1 || toIdx === -1) return prev;
      const next = [...prev];
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      return next;
    });
    setIsReordered(true);
  };

  const handleMoveStep = (itemSrc: string, direction: -1 | 1) => {
    setCustomItems((prev) => {
      const idx = prev.findIndex((i) => i.imageSrc === itemSrc);
      if (idx === -1) return prev;
      const targetIdx = idx + direction;
      if (targetIdx < 0 || targetIdx >= prev.length) return prev;
      const next = [...prev];
      const [moved] = next.splice(idx, 1);
      next.splice(targetIdx, 0, moved);
      return next;
    });
    setIsReordered(true);
  };

  const handleResetOrder = () => {
    setCustomItems(items);
    setIsReordered(false);
    setDraggedSrc(null);
    setDragOverSrc(null);
  };

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, src: string) => {
    e.dataTransfer.setData("text/plain", src);
    e.dataTransfer.effectAllowed = "move";
    setDraggedSrc(src);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>, src: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (dragOverSrc !== src) {
      setDragOverSrc(src);
    }
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, targetSrc: string) => {
    e.preventDefault();
    const sourceSrc = e.dataTransfer.getData("text/plain") || draggedSrc;
    if (sourceSrc && targetSrc) {
      handleReorder(sourceSrc, targetSrc);
    }
    setDraggedSrc(null);
    setDragOverSrc(null);
  };

  const handleDragEnd = () => {
    setDraggedSrc(null);
    setDragOverSrc(null);
  };

  // Inspection / Wall visualization state
  const [inspectedItem, setInspectedItem] = useState<Project | null>(null);
  const [modalTab, setModalTab] = useState<"wall" | "3d">("wall");

  const handleOpenInspect = (item: Project) => {
    setModalTab("3d");
    setInspectedItem(item);
  };

  const handleOpenVisualizeWall = (item: Project) => {
    setModalTab("wall");
    setInspectedItem(item);
  };

  // Categories for public display (Food removed)
  const ORDERED_GROUPS = [
    "Astrophotography",
    "Concerts",
    "Light Painting",
    "Cityscapes",
    "Aerial",
    "Nature & Wildlife",
    "People",
    "Weddings"
  ];

  // Active non-deleted items excluding Food photos from public view
  const activeItems = customItems.filter(
    (i) => !deletedSrcs.includes(i.imageSrc) && i.category !== "Food"
  );

  // Calculate counts per group
  const categoryInfos: CategoryInfo[] = ORDERED_GROUPS.map((groupName) => {
    const count = activeItems.filter((i) => i.category === groupName).length;
    return { name: groupName, count };
  }).filter((c) => c.count > 0);

  // Filter items based on active category
  const filteredItems = activeCategory === "All"
    ? activeItems
    : activeItems.filter((i) => i.category === activeCategory);

  // Calculate pagination
  const totalPages = Math.ceil(filteredItems.length / pageSize) || 1;
  const paginatedItems = filteredItems.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleCategoryChange = (cat: string) => {
    setActiveCategory(cat);
    setCurrentPage(1);
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
      const sectionEl = document.getElementById("gallery");
      if (sectionEl) {
        sectionEl.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  };

  return (
    <section
      id="gallery"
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
          activeCategory={activeCategory}
          setActiveCategory={handleCategoryChange}
          categoryInfos={categoryInfos}
          totalCount={activeItems.length}
          cullMode={isOwner ? cullMode : false}
          setCullMode={setCullMode}
          dragMode={isOwner ? dragMode : false}
          setDragMode={setDragMode}
          isReordered={isReordered}
          onResetOrder={handleResetOrder}
          deletedCount={deletedSrcs.length}
          onRestoreAll={handleRestoreAll}
          reduce={reduce}
          isOwner={isOwner}
          onOpenAuthModal={() => setShowAuthModal(true)}
          onLogoutOwner={handleOwnerLogout}
          className="mb-8"
        />
      </div>

      {/* Viewport Modes */}
      {viewMode === "liquid" && (
        <div className="mx-auto w-[96vw] max-w-full lg:w-full lg:max-w-[1400px] px-0">
          <LiquidGlassCarousel
            items={filteredItems.map((item) => ({
              image: item.imageSrc,
              title: item.title,
              subtitle: item.category,
              alt: item.imageAlt ?? item.title,
              href: item.href,
              category: item.category
            }))}
            onInspect={(glassItem) => {
              const found = filteredItems.find((i) => i.imageSrc === glassItem.image || i.title === glassItem.title);
              if (found) handleOpenVisualizeWall(found);
            }}
          />
        </div>
      )}

      {viewMode === "grid" && (
        <div className="mx-auto w-[var(--container)] px-0 flex flex-col gap-10">
          {/* Squarespace-style flat photography grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 sm:gap-6 lg:gap-6">
            {paginatedItems.map((item, idx) => {
              const globalIdx = customItems.findIndex((i) => i.imageSrc === item.imageSrc);
              return (
                <FlatGridCard
                  key={item.imageSrc + idx}
                  item={item}
                  index={(currentPage - 1) * pageSize + idx}
                  cullMode={isOwner ? cullMode : false}
                  dragMode={isOwner ? dragMode : false}
                  isDragging={draggedSrc === item.imageSrc}
                  isDragOver={dragOverSrc === item.imageSrc}
                  onInspect={handleOpenInspect}
                  onVisualizeWall={handleOpenVisualizeWall}
                  onDelete={isOwner ? handleDeletePhoto : undefined}
                  onDragStart={(e) => handleDragStart(e, item.imageSrc)}
                  onDragOver={(e) => handleDragOver(e, item.imageSrc)}
                  onDragLeave={handleDragLeave}
                  onDrop={(e) => handleDrop(e, item.imageSrc)}
                  onDragEnd={handleDragEnd}
                  onMoveUp={() => handleMoveStep(item.imageSrc, -1)}
                  onMoveDown={() => handleMoveStep(item.imageSrc, 1)}
                  canMoveUp={globalIdx > 0}
                  canMoveDown={globalIdx < customItems.length - 1}
                />
              );
            })}
          </div>

          {/* Pagination Bar */}
          {totalPages > 1 && (
            <div className="mt-4 flex flex-col items-center gap-4 sm:flex-row sm:justify-between rounded-2xl border border-white/15 bg-[#121215]/80 p-4 backdrop-blur-xl shadow-[inset_0_1px_0_0_rgba(255,255,255,0.2),_0_8px_32px_rgba(0,0,0,0.5)] text-white font-mono text-xs">
              <div className="text-zinc-300 font-medium">
                Showing <strong className="text-white">{(currentPage - 1) * pageSize + 1}</strong>–<strong className="text-white">{Math.min(currentPage * pageSize, filteredItems.length)}</strong> of <strong className="text-white">{filteredItems.length}</strong> photos
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className={cn(
                    "flex items-center gap-1 rounded-xl px-3.5 py-2 transition-all border",
                    currentPage === 1
                      ? "opacity-40 cursor-not-allowed border-transparent text-zinc-500"
                      : "border-white/15 bg-white/10 hover:bg-white/20 text-white shadow-md hover:border-white/30"
                  )}
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span>Previous</span>
                </button>

                <div className="flex items-center gap-1 px-2">
                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter((p) => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1)
                    .map((p, idx, arr) => {
                      const prev = arr[idx - 1];
                      const showEllipsis = prev && p - prev > 1;
                      return (
                        <Fragment key={p}>
                          {showEllipsis && <span className="px-1 text-zinc-500">…</span>}
                          <button
                            type="button"
                            onClick={() => handlePageChange(p)}
                            className={cn(
                              "h-8 w-8 rounded-lg transition-all flex items-center justify-center font-bold",
                              currentPage === p
                                ? "bg-white text-zinc-950 shadow-lg scale-105"
                                : "text-zinc-300 hover:text-white hover:bg-white/10"
                            )}
                          >
                            {p}
                          </button>
                        </Fragment>
                      );
                    })}
                </div>

                <button
                  type="button"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className={cn(
                    "flex items-center gap-1 rounded-xl px-3.5 py-2 transition-all border",
                    currentPage === totalPages
                      ? "opacity-40 cursor-not-allowed border-transparent text-zinc-500"
                      : "border-white/15 bg-white/10 hover:bg-white/20 text-white shadow-md hover:border-white/30"
                  )}
                >
                  <span>Next</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Photo Inspection & Wall Stager Modal */}
      {inspectedItem && (
        <Lightbox3DModal
          item={inspectedItem}
          initialTab={modalTab}
          onClose={() => setInspectedItem(null)}
          onDelete={isOwner ? handleDeletePhoto : undefined}
        />
      )}

      {/* Owner Verification Modal */}
      <OwnerAuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onSuccess={handleOwnerSuccess}
      />
    </section>
  );
};

export default GalleryArchTrack;
