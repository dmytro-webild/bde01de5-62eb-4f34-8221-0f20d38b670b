import { motion, useReducedMotion } from "motion/react";
import {
  Sparkles,
  Camera,
  ArrowRight,
  ArrowLeft,
  Compass,
  ShieldCheck
} from "lucide-react";
import Media from "@/components/kit/Media";
import { useKitMotion } from "@/components/kit/kitMotion";
import { getImageVariant } from "@/utils/imageUtils";

const USER_PHOTO = getImageVariant("https://storage.googleapis.com/webild/users/user_3NYkl07BzgtbUl2D5iTPdsLFqJU/uploaded-1797478941197-55eeojxu.jpg", 800, "webp");

export default function AboutPage() {
  const reduce = useReducedMotion();
  const kit = useKitMotion();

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
              <span>Artist Profile</span>
            </div>

            <div className="flex items-center gap-4 sm:gap-6 flex-wrap">
              <Media
                src={USER_PHOTO}
                alt="Jack Davis Face Avatar"
                loading="lazy"
                decoding="async"
                className="size-16 sm:size-20 rounded-full object-cover border-2 border-accent/80 shadow-lg ring-4 ring-accent/15"
              />
              <div>
                <h1 className="text-[length:var(--text-display)] font-[family-name:var(--font-heading)] font-[var(--heading-weight)] tracking-[var(--heading-tracking)] leading-none">
                  About Jack Davis
                </h1>
                <p className="text-[length:var(--text-h3)] text-muted-foreground font-sans mt-2">
                  Nature & Astrophotography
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

        {/* Featured Photo Section */}
        <div className="mb-20">
          <motion.div {...rise(0.1)} className="max-w-3xl mx-auto">
            <div className="kit-card relative overflow-hidden border border-border bg-card p-5 sm:p-8 shadow-2xl">
              {/* Metadata Header */}
              <div className="mb-4 flex items-center justify-between text-xs sm:text-sm font-mono text-muted-foreground">
                <div className="flex items-center gap-2">
                  <span className="size-2 rounded-full bg-accent animate-pulse" />
                  <span className="text-accent font-bold uppercase tracking-wider">Jack Davis // Portrait</span>
                </div>
                <span className="hidden sm:inline-block">After Dark / Above the Clouds</span>
              </div>

              {/* Main Photo Container */}
              <div className="relative aspect-[3/4] sm:aspect-[4/3] w-full overflow-hidden rounded-[var(--radius-image)] bg-black/60 shadow-inner border border-border/40">
                <Media
                  src={USER_PHOTO}
                  alt="Jack Davis Photographer Portrait"
                  className="h-full w-full object-cover"
                />

                {/* Bottom Caption Card */}
                <div className="absolute bottom-4 left-4 right-4 p-4 sm:p-5 rounded-[var(--radius-card)] bg-background/90 backdrop-blur-xl border border-border/80 text-foreground shadow-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="font-mono text-xs sm:text-sm font-bold text-accent uppercase tracking-wider">
                      Jack Davis — Photographer
                    </h3>
                    <p className="text-xs sm:text-sm font-sans text-muted-foreground mt-0.5">
                      Nature & Astrophotography
                    </p>
                  </div>

                  <div className="shrink-0 flex items-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-accent/15 border border-accent/40 text-accent font-mono text-xs font-semibold uppercase">
                      Signed Edition
                    </span>
                  </div>
                </div>
              </div>

              {/* Footer Badge */}
              <div className="mt-4 flex items-center justify-between text-xs font-mono text-muted-foreground">
                <span>© 2026 Jack Davis Photography</span>
                <span className="text-accent font-medium">Pacific Northwest & Taiwan</span>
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
                Where I’m From
              </h3>
              <p className="text-sm font-sans text-muted-foreground leading-relaxed">
                I’m from the Pacific Northwest and currently enjoying an extended stay in Taiwan, getting to know the island through my camera. A familiar stretch of coast looks different every time the tide turns. That’s what brings me back to the same places with a camera.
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
                Look Up
              </h3>
              <p className="text-sm font-sans text-muted-foreground leading-relaxed">
                When I photograph the Milky Way, I start with the ground beneath it. A stand of firs, a bend in the road, the ridge of a mountain. Those details tell you where you were when you looked up.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-border font-mono text-xs text-accent">
              02 // ASTROPHOTOGRAPHY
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
                Every print is personally hand-signed by Jack Davis with a certificate of authenticity. You can select from different paper types, border sizes, dimensions, and optional framing. Contact me to book a call where I can briefly discuss bringing your vision to life.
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
            Ready to Collaborate or Commission?
          </h2>
          <p className="text-base font-sans text-muted-foreground mb-8">
            Whether booking a shoot, commissioning a custom photograph, or selecting paper types, border sizes, dimensions, and optional framing for fine art prints, contact me to book a call where I can briefly discuss bringing your vision to life.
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
