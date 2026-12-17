import { useState, useRef, type MouseEvent } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  Sparkles,
  Camera,
  Rotate3d,
  Sliders,
  Sun,
  ArrowRight,
  ArrowLeft,
  Compass,
  Eye,
  ShieldCheck
} from "lucide-react";
import Media from "@/components/kit/Media";
import { useKitMotion } from "@/components/kit/kitMotion";

const USER_PHOTO = "https://storage.googleapis.com/webild/users/user_3NYkl07BzgtbUl2D5iTPdsLFqJU/uploaded-1797478941197-55eeojxu.jpg";

type TiltMode = "dynamic" | "stage" | "extreme";
type LightingMode = "studio" | "warm" | "astro";

export default function AboutPage() {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tiltMode, setTiltMode] = useState<TiltMode>("dynamic");
  const [lightingMode, setLightingMode] = useState<LightingMode>("studio");
  const [depthExtrusion, setDepthExtrusion] = useState<number>(35);
  const [tilt, setTilt] = useState({ rotX: 0, rotY: 0, glareX: 50, glareY: 50, isHovered: false });
  const reduce = useReducedMotion();
  const kit = useKitMotion();

  const handlePointerMove = (e: MouseEvent<HTMLDivElement>) => {
    if (reduce || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const dx = (e.clientX - rect.left) / rect.width - 0.5;
    const dy = (e.clientY - rect.top) / rect.height - 0.5;

    const multiplier = tiltMode === "extreme" ? 30 : tiltMode === "stage" ? 14 : 22;

    setTilt({
      rotX: -dy * multiplier,
      rotY: dx * multiplier,
      glareX: (dx + 0.5) * 100,
      glareY: (dy + 0.5) * 100,
      isHovered: true
    });
  };

  const handlePointerLeave = () => {
    setTilt({ rotX: 0, rotY: 0, glareX: 50, glareY: 50, isHovered: false });
  };

  const glareGradient =
    lightingMode === "astro"
      ? `radial-gradient(circle 450px at ${tilt.glareX}% ${tilt.glareY}%, rgba(212, 200, 255, 0.35) 0%, rgba(99, 102, 241, 0.15) 50%, transparent 80%)`
      : lightingMode === "warm"
      ? `radial-gradient(circle 450px at ${tilt.glareX}% ${tilt.glareY}%, rgba(251, 146, 60, 0.3) 0%, rgba(244, 63, 94, 0.12) 50%, transparent 80%)`
      : `radial-gradient(circle 450px at ${tilt.glareX}% ${tilt.glareY}%, rgba(255, 255, 255, 0.3) 0%, rgba(244, 240, 255, 0.08) 50%, transparent 80%)`;

  const rise = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: "1.5rem" },
    animate: { opacity: 1, y: 0 },
    transition: { duration: kit.base, ease: kit.ease, delay }
  });

  return (
    <div className="relative isolate bg-background text-foreground min-h-svh pt-28 pb-24">
      {/* Background subtle gradient glow */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 size-[650px] rounded-full bg-accent/8 blur-[140px]" />
      </div>

      <div className="w-[var(--container)] mx-auto px-4 sm:px-6 relative z-10">
        {/* Navigation back link */}
        <motion.div {...rise(0)} className="mb-8">
          <a
            href="/"
            className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-muted-foreground hover:text-accent transition-colors"
          >
            <ArrowLeft className="size-4" />
            <span>Back to Home</span>
          </a>
        </motion.div>

        {/* Hero title header */}
        <motion.div {...rise(0.05)} className="flex flex-col md:flex-row md:items-end justify-between mb-16 pb-8 border-b border-border gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-border bg-card/60 backdrop-blur-sm text-xs font-mono tracking-wider uppercase mb-4 text-accent">
              <Sparkles className="size-3.5" />
              <span>Interactive 3D Artist Profile</span>
            </div>

            <div className="flex items-center gap-4 sm:gap-6 flex-wrap">
              <img
                src={USER_PHOTO}
                alt="Jack Davis Face Avatar"
                className="size-16 sm:size-20 rounded-full object-cover border-2 border-accent/80 shadow-lg ring-4 ring-accent/15"
              />
              <div>
                <h1 className="text-[length:var(--text-display)] font-[family-name:var(--font-heading)] font-[var(--heading-weight)] tracking-[var(--heading-tracking)] leading-none">
                  About Jack Davis
                </h1>
                <p className="text-[length:var(--text-h3)] text-muted-foreground font-sans mt-2">
                  Landscape, Astrophotography & Architectural Fine Art
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 self-start md:self-auto">
            <a
              href="/#contact-arch-window"
              className="btn-primary inline-flex items-center gap-2 px-5 py-3 font-mono text-xs uppercase tracking-wider font-semibold"
            >
              <span>Book / Inquire</span>
              <ArrowRight className="size-4" />
            </a>
          </div>
        </motion.div>

        {/* Featured 3D Interactive Photo Section */}
        <div className="mb-20">
          <motion.div {...rise(0.1)} className="text-center max-w-2xl mx-auto mb-8">
            <h2 className="text-[length:var(--text-h2)] font-[family-name:var(--font-heading)] font-[var(--heading-weight)] tracking-[var(--heading-tracking)]">
              3D Interactive Portrait
            </h2>
            <p className="text-sm font-sans text-muted-foreground mt-2">
              Move your cursor or drag across the card to experience real-time 3D depth tilt, specular reflections, and multi-layer parallax.
            </p>
          </motion.div>

          {/* Interactive Controls Bar */}
          <motion.div {...rise(0.15)} className="max-w-4xl mx-auto mb-6 p-4 rounded-[var(--radius-card)] bg-card border border-border backdrop-blur-md flex flex-wrap items-center justify-between gap-4 shadow-xs">
            <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
              <span className="flex items-center gap-1.5 text-accent font-semibold uppercase">
                <Rotate3d className="size-4" />
                <span>3D Mode:</span>
              </span>

              {(["dynamic", "stage", "extreme"] as TiltMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setTiltMode(mode)}
                  className={`px-3 py-1.5 rounded-[var(--radius-button)] border transition-all uppercase cursor-pointer ${
                    tiltMode === mode
                      ? "bg-accent text-accent-foreground border-accent font-semibold"
                      : "bg-background/60 border-border text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
              <span className="flex items-center gap-1.5 text-accent font-semibold uppercase">
                <Sun className="size-4" />
                <span>Light FX:</span>
              </span>

              {(["studio", "warm", "astro"] as LightingMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setLightingMode(mode)}
                  className={`px-3 py-1.5 rounded-[var(--radius-button)] border transition-all uppercase cursor-pointer ${
                    lightingMode === mode
                      ? "bg-accent text-accent-foreground border-accent font-semibold"
                      : "bg-background/60 border-border text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3 text-xs font-mono">
              <span className="flex items-center gap-1.5 text-accent font-semibold uppercase">
                <Sliders className="size-4" />
                <span>Depth:</span>
              </span>
              {[20, 35, 55].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDepthExtrusion(d)}
                  className={`px-2.5 py-1 rounded-md border transition-all cursor-pointer ${
                    depthExtrusion === d
                      ? "bg-accent/20 text-accent border-accent font-bold"
                      : "bg-background/40 border-border text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {d}px
                </button>
              ))}
            </div>
          </motion.div>

          {/* Large 3D Interactive Card Stage */}
          <motion.div {...rise(0.2)} className="max-w-3xl mx-auto [perspective:1400px]">
            <div
              ref={cardRef}
              onMouseMove={handlePointerMove}
              onMouseLeave={handlePointerLeave}
              className="relative cursor-pointer select-none group"
            >
              <div
                className="kit-card relative overflow-hidden border border-border bg-card p-5 sm:p-8 shadow-2xl transition-all duration-300 ease-out group-hover:border-accent/80 group-hover:shadow-accent/20"
                style={{
                  transformStyle: "preserve-3d",
                  transform: tilt.isHovered
                    ? `perspective(1200px) rotateX(${tilt.rotX.toFixed(2)}deg) rotateY(${tilt.rotY.toFixed(2)}deg) translateZ(${depthExtrusion}px) scale(1.01)`
                    : "perspective(1200px) rotateX(0deg) rotateY(0deg) translateZ(0px) scale(1)",
                  transition: tilt.isHovered ? "transform 0.1s ease-out" : "transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)"
                }}
              >
                {/* 3D Metadata Header */}
                <div
                  className="mb-4 flex items-center justify-between text-xs sm:text-sm font-mono text-muted-foreground"
                  style={{ transform: tilt.isHovered ? `translateZ(${depthExtrusion * 0.8}px)` : "translateZ(0px)" }}
                >
                  <div className="flex items-center gap-2">
                    <span className="size-2 rounded-full bg-accent animate-pulse" />
                    <span className="text-accent font-bold uppercase tracking-wider">Jack Davis // 3D Interactive Portrait</span>
                  </div>
                  <span className="hidden sm:inline-block">Medium Format / 100MP</span>
                </div>

                {/* Main Photo Container */}
                <div className="relative aspect-[3/4] sm:aspect-[4/3] w-full overflow-hidden rounded-[var(--radius-image)] bg-black/60 shadow-inner border border-border/40">
                  <Media
                    src={USER_PHOTO}
                    alt="Jack Davis Photographer Portrait"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    style={{
                      transform: tilt.isHovered
                        ? `translate3d(${-tilt.rotY * 0.9}px, ${tilt.rotX * 0.9}px, 0) scale(1.06)`
                        : "translate3d(0,0,0) scale(1)",
                      transition: tilt.isHovered ? "transform 0.1s ease-out" : "transform 0.6s ease-out"
                    }}
                  />

                  {/* Specular Glare & Dynamic Lighting Overlay */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 mix-blend-screen"
                    style={{
                      background: glareGradient
                    }}
                  />

                  {/* 3D Floating Interactive HUD Element */}
                  <div
                    className="absolute top-4 right-4 px-3.5 py-2 rounded-[var(--radius)] bg-background/85 backdrop-blur-md border border-border/80 text-foreground font-mono text-xs transition-transform duration-300 shadow-lg hidden sm:flex items-center gap-2"
                    style={{ transform: tilt.isHovered ? `translateZ(${depthExtrusion * 1.5}px)` : "translateZ(0px)" }}
                  >
                    <Eye className="size-4 text-accent" />
                    <span>3D Tilt Active: {tilt.rotX.toFixed(0)}° / {tilt.rotY.toFixed(0)}°</span>
                  </div>

                  {/* 3D Floating Bottom Caption Card */}
                  <div
                    className="absolute bottom-4 left-4 right-4 p-4 sm:p-5 rounded-[var(--radius-card)] bg-background/90 backdrop-blur-xl border border-border/80 text-foreground shadow-2xl transition-transform duration-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    style={{ transform: tilt.isHovered ? `translateZ(${depthExtrusion * 1.4}px)` : "translateZ(0px)" }}
                  >
                    <div>
                      <h3 className="font-mono text-xs sm:text-sm font-bold text-accent uppercase tracking-wider">
                        Jack Davis — Master Photographer
                      </h3>
                      <p className="text-xs sm:text-sm font-sans text-muted-foreground mt-0.5">
                        High-Altitude Alpine Landscapes, Astrophotography & Architectural Fine Art
                      </p>
                    </div>

                    <div className="shrink-0 flex items-center gap-2">
                      <span className="px-3 py-1 rounded-full bg-accent/15 border border-accent/40 text-accent font-mono text-xs font-semibold uppercase">
                        Signed Edition
                      </span>
                    </div>
                  </div>
                </div>

                {/* 3D Footer Badge */}
                <div
                  className="mt-4 flex items-center justify-between text-xs font-mono text-muted-foreground"
                  style={{ transform: tilt.isHovered ? `translateZ(${depthExtrusion * 0.7}px)` : "translateZ(0px)" }}
                >
                  <span>© 2026 Jack Davis Photography</span>
                  <span className="text-accent font-medium">Hover & drag to rotate in 3D</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Story & Creative Philosophy Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-20">
          <motion.div {...rise(0.1)} className="kit-card p-8 border border-border bg-card flex flex-col justify-between">
            <div>
              <div className="p-3 rounded-md bg-accent/10 text-accent w-fit mb-6">
                <Compass className="size-6" />
              </div>
              <h3 className="text-[length:var(--text-h2)] font-[family-name:var(--font-heading)] font-[var(--heading-weight)] tracking-[var(--heading-tracking)] mb-3">
                The Wilderness Vision
              </h3>
              <p className="text-sm font-sans text-muted-foreground leading-relaxed">
                I’m from the Pacific Northwest and currently enjoying an extended stay in Taiwan, getting to know the island through my camera. Traveling to remote high-altitude ridges and coastal headlands before dawn allows me to capture rare, undisturbed atmosphere. My work balances the stillness of ancient landscapes with dynamic astronomical phenomena.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-border font-mono text-xs text-accent">
              01 // ASTRO & LANDSCAPE
            </div>
          </motion.div>

          <motion.div {...rise(0.15)} className="kit-card p-8 border border-border bg-card flex flex-col justify-between">
            <div>
              <div className="p-3 rounded-md bg-accent/10 text-accent w-fit mb-6">
                <Camera className="size-6" />
              </div>
              <h3 className="text-[length:var(--text-h2)] font-[family-name:var(--font-heading)] font-[var(--heading-weight)] tracking-[var(--heading-tracking)] mb-3">
                Precision & Geometry
              </h3>
              <p className="text-sm font-sans text-muted-foreground leading-relaxed">
                Modern architecture demands absolute precision in vertical lines, shadow density, and glass reflection. I work closely with architects and interior design studios to highlight structural character under ideal sunlight.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-border font-mono text-xs text-accent">
              02 // ARCHITECTURAL MASTERY
            </div>
          </motion.div>

          <motion.div {...rise(0.2)} className="kit-card p-8 border border-border bg-card flex flex-col justify-between">
            <div>
              <div className="p-3 rounded-md bg-accent/10 text-accent w-fit mb-6">
                <ShieldCheck className="size-6" />
              </div>
              <h3 className="text-[length:var(--text-h2)] font-[family-name:var(--font-heading)] font-[var(--heading-weight)] tracking-[var(--heading-tracking)] mb-3">
                Archival Fine Art
              </h3>
              <p className="text-sm font-sans text-muted-foreground leading-relaxed">
                Every print is individually inspected, printed on 100% cotton rag archival paper using pigment-based inks, and issued with an embossed certificate of authenticity for collectors worldwide.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-border font-mono text-xs text-accent">
              03 // MUSEUM QUALITY
            </div>
          </motion.div>
        </div>

        {/* Stats Grid */}
        <motion.div {...rise(0.25)} className="kit-card p-8 sm:p-12 border border-border bg-card mb-20 shadow-xs">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <p className="text-3xl sm:text-4xl md:text-5xl font-[family-name:var(--font-heading)] font-bold text-accent">12+</p>
              <p className="text-xs sm:text-sm font-mono uppercase tracking-wider text-muted-foreground mt-2">Years Behind Lens</p>
            </div>
            <div>
              <p className="text-3xl sm:text-4xl md:text-5xl font-[family-name:var(--font-heading)] font-bold text-accent">150+</p>
              <p className="text-xs sm:text-sm font-mono uppercase tracking-wider text-muted-foreground mt-2">Collector Prints</p>
            </div>
            <div>
              <p className="text-3xl sm:text-4xl md:text-5xl font-[family-name:var(--font-heading)] font-bold text-accent">40+</p>
              <p className="text-xs sm:text-sm font-mono uppercase tracking-wider text-muted-foreground mt-2">Astro Expeditions</p>
            </div>
            <div>
              <p className="text-3xl sm:text-4xl md:text-5xl font-[family-name:var(--font-heading)] font-bold text-accent">100%</p>
              <p className="text-xs sm:text-sm font-mono uppercase tracking-wider text-muted-foreground mt-2">Archival Guarantee</p>
            </div>
          </div>
        </motion.div>

        {/* Call to Action */}
        <motion.div {...rise(0.3)} className="text-center max-w-2xl mx-auto py-8">
          <h2 className="text-[length:var(--text-h1)] font-[family-name:var(--font-heading)] font-[var(--heading-weight)] tracking-[var(--heading-tracking)] mb-4">
            Ready to Collaborate or Collect?
          </h2>
          <p className="text-base font-sans text-muted-foreground mb-8">
            Explore our curated print gallery or inquire about custom architectural and portrait commissions.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <a
              href="/#gallery"
              className="btn-primary inline-flex items-center gap-2 px-6 py-3.5 font-mono text-xs uppercase tracking-wider font-semibold"
            >
              <span>Explore Selected Works</span>
              <ArrowRight className="size-4" />
            </a>

            <a
              href="/#contact-arch-window"
              className="btn-secondary inline-flex items-center gap-2 px-6 py-3.5 font-mono text-xs uppercase tracking-wider font-semibold"
            >
              <span>Inquire Commission</span>
            </a>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
