import { useRef, useState, type MouseEvent } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, Sparkles, Camera, MapPin, Award, Layers } from "lucide-react";
import Media from "@/components/kit/Media";
import { useKitMotion } from "@/components/kit/kitMotion";

const USER_PHOTO = "https://storage.googleapis.com/webild/users/user_3NYkl07BzgtbUl2D5iTPdsLFqJU/uploaded-1797478941197-55eeojxu.jpg";

type AboutMeSectionProps = {
  title?: string;
  subtitle?: string;
  description?: string;
};

export default function AboutMeSection({
  title = "About Me",
  subtitle = "Nature Photographer & Astrophotographer",
  description = "I’m from the Pacific Northwest and currently enjoying an extended stay in Taiwan, getting to know the island through my camera. I’m drawn to the hour when the last light leaves the mountains and the first stars appear. Some nights I go out for the Milky Way and come home with a photograph of fog."
}: AboutMeSectionProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rotX: 0, rotY: 0, glareX: 50, glareY: 50, isHovered: false });
  const reduce = useReducedMotion();
  const kit = useKitMotion();

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (reduce || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const dx = (e.clientX - rect.left) / rect.width - 0.5;
    const dy = (e.clientY - rect.top) / rect.height - 0.5;

    setTilt({
      rotX: -dy * 18,
      rotY: dx * 18,
      glareX: (dx + 0.5) * 100,
      glareY: (dy + 0.5) * 100,
      isHovered: true
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rotX: 0, rotY: 0, glareX: 50, glareY: 50, isHovered: false });
  };

  const rise = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: "1.5rem" },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.2 },
    transition: { duration: kit.base, ease: kit.ease, delay }
  });

  return (
    <section
      id="about"
      data-webild-section="AboutMeSection"
      data-webild-section-id="AboutMeSection-1"
      data-section="about"
      className="relative z-10 py-[var(--section-space)] bg-background text-foreground overflow-hidden border-t border-border"
    >
      <div className="w-[var(--container)] mx-auto px-4 sm:px-6">
        {/* Header section with user photo right next to title */}
        <motion.div {...rise(0)} className="flex flex-col md:flex-row md:items-end justify-between mb-12 lg:mb-16 gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-border bg-card/60 backdrop-blur-sm text-xs font-mono uppercase tracking-widest text-accent mb-4">
              <Sparkles className="size-3.5" />
              <span>Artist Profile</span>
            </div>

            {/* Title with face photo next to it */}
            <div className="flex items-center gap-4 sm:gap-6 flex-wrap">
              <div className="relative group shrink-0">
                <img
                  src={USER_PHOTO}
                  alt="Jack Davis"
                  className="size-14 sm:size-16 md:size-20 rounded-full object-cover border-2 border-accent/80 shadow-lg ring-4 ring-accent/15 transition-transform duration-300 group-hover:scale-105"
                />
                <span
                  className="absolute bottom-0 right-0 size-3.5 sm:size-4.5 rounded-full bg-emerald-500 border-2 border-background"
                  title="Available for commissions"
                />
              </div>

              <div className="flex flex-col">
                <a href="/about" className="group/title inline-flex items-center gap-3 hover:text-accent transition-colors">
                  <h2 className="text-[length:var(--text-h1)] font-[family-name:var(--font-heading)] font-[var(--heading-weight)] tracking-[var(--heading-tracking)] leading-[var(--heading-leading)]">
                    {title}
                  </h2>
                  <span className="inline-flex items-center justify-center size-8 sm:size-10 rounded-full bg-card border border-border text-foreground transition-transform duration-300 group-hover/title:translate-x-1 group-hover/title:bg-accent group-hover/title:text-accent-foreground group-hover/title:border-accent shrink-0">
                    <ArrowRight className="size-4 sm:size-5" />
                  </span>
                </a>
                <p className="text-[length:var(--text-h3)] text-muted-foreground font-sans font-normal mt-1">
                  {subtitle}
                </p>
              </div>
            </div>
          </div>

          <a
            href="/about"
            className="btn-secondary inline-flex items-center gap-3 px-5 py-3 font-mono text-xs uppercase tracking-wider font-semibold self-start md:self-auto group"
          >
            <img
              src={USER_PHOTO}
              alt="Jack Davis face"
              className="size-5 rounded-full object-cover border border-accent/60"
            />
            <span>About Me Landing Page</span>
            <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
          </a>
        </motion.div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Interactive 3D Portrait Preview Card */}
          <motion.div {...rise(0.1)} className="lg:col-span-5 [perspective:1200px]">
            <div
              ref={cardRef}
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              className="relative cursor-pointer select-none group"
            >
              <div
                className="kit-card relative overflow-hidden border border-border bg-card p-4 sm:p-6 transition-all duration-300 ease-out group-hover:border-accent/60 group-hover:shadow-2xl group-hover:shadow-accent/15"
                style={{
                  transformStyle: "preserve-3d",
                  transform: tilt.isHovered
                    ? `perspective(1000px) rotateX(${tilt.rotX.toFixed(2)}deg) rotateY(${tilt.rotY.toFixed(2)}deg) translateZ(20px)`
                    : "perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px)",
                  transition: tilt.isHovered ? "transform 0.1s ease-out" : "transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)"
                }}
              >
                {/* Header metadata */}
                <div
                  className="mb-4 flex items-center justify-between text-xs font-mono text-muted-foreground"
                  style={{ transform: tilt.isHovered ? "translateZ(18px)" : "translateZ(0px)" }}
                >
                  <span className="text-accent font-semibold uppercase tracking-wider">Jack Davis // Portrait</span>
                  <span>From the PNW</span>
                </div>

                {/* Photo frame */}
                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[var(--radius-image)] bg-black/40 border border-border/40">
                  <Media
                    src={USER_PHOTO}
                    alt="Jack Davis Photographer Portrait"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />

                  {/* Specular glare */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 mix-blend-screen"
                    style={{
                      background: `radial-gradient(circle 280px at ${tilt.glareX}% ${tilt.glareY}%, rgba(244, 240, 255, 0.25) 0%, transparent 80%)`
                    }}
                  />

                  {/* Floating HUD caption */}
                  <div
                    className="absolute bottom-3 left-3 right-3 p-3.5 rounded-[var(--radius)] bg-background/90 backdrop-blur-md border border-border/80 text-foreground transition-transform duration-300"
                    style={{ transform: tilt.isHovered ? "translateZ(35px)" : "translateZ(0px)" }}
                  >
                    <p className="font-mono text-xs font-semibold text-accent uppercase tracking-wider">
                      Interactive 3D Preview
                    </p>
                    <p className="text-xs font-sans text-muted-foreground mt-0.5">
                      Hover to feel real-time depth tilt & light glare
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Bio details & highlights */}
          <motion.div {...rise(0.2)} className="lg:col-span-7 flex flex-col justify-center space-y-6">
            <h3 className="text-[length:var(--text-h2)] font-[family-name:var(--font-heading)] font-[var(--heading-weight)] tracking-[var(--heading-tracking)] leading-tight">
              I like to stay past sunset.
            </h3>

            <p className="text-[length:var(--text-body-lg)] text-muted-foreground font-sans leading-relaxed">
              {description}
            </p>

            {/* Feature pills grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-2">
              <div className="flex items-start gap-3.5 p-4 rounded-[var(--radius)] border border-border bg-card/50 backdrop-blur-xs">
                <div className="p-2.5 rounded-md bg-accent/10 text-accent shrink-0">
                  <Camera className="size-5" />
                </div>
                <div>
                  <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-foreground">High-Altitude Astro</h4>
                  <p className="text-xs text-muted-foreground font-sans mt-1">Deep sky exposures in light-pollution-free mountain peaks.</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 p-4 rounded-[var(--radius)] border border-border bg-card/50 backdrop-blur-xs">
                <div className="p-2.5 rounded-md bg-accent/10 text-accent shrink-0">
                  <MapPin className="size-5" />
                </div>
                <div>
                  <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-foreground">Custom Commissions</h4>
                  <p className="text-xs text-muted-foreground font-sans mt-1">Available for shoot bookings & custom commissions to capture a special person, place, or idea in a print.</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 p-4 rounded-[var(--radius)] border border-border bg-card/50 backdrop-blur-xs">
                <div className="p-2.5 rounded-md bg-accent/10 text-accent shrink-0">
                  <Award className="size-5" />
                </div>
                <div>
                  <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-foreground">Archival Fine Art Printing</h4>
                  <p className="text-xs text-muted-foreground font-sans mt-1">
                    Museum-grade archival prints, each personally hand-signed. You can select from different paper types, border sizes, dimensions, and optional framing. Contact me to book a call where I can briefly discuss bringing your vision to life.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 p-4 rounded-[var(--radius)] border border-border bg-card/50 backdrop-blur-xs">
                <div className="p-2.5 rounded-md bg-accent/10 text-accent shrink-0">
                  <Layers className="size-5" />
                </div>
                <div>
                  <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-foreground">Interactive 3D Experience</h4>
                  <p className="text-xs text-muted-foreground font-sans mt-1">Explore the full 3D interactive portrait on the landing page.</p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <a
                href="/about"
                className="btn-primary inline-flex items-center gap-2.5 px-6 py-3.5 font-mono text-xs uppercase tracking-wider font-semibold"
              >
                <img
                  src={USER_PHOTO}
                  alt="Jack Davis"
                  className="size-5 rounded-full object-cover border border-background shrink-0"
                />
                <span>View Full About Me & 3D Portrait</span>
                <ArrowRight className="size-4" />
              </a>

              <a
                href="#contact-arch-window"
                className="btn-secondary inline-flex items-center gap-2 px-6 py-3.5 font-mono text-xs uppercase tracking-wider font-semibold"
              >
                <span>Inquire Session</span>
              </a>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
