import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, Sparkles, Camera, MapPin, Award } from "lucide-react";
import Media from "@/components/kit/Media";
import { useKitMotion } from "@/components/kit/kitMotion";
import { getImageVariant } from "@/utils/imageUtils";

const USER_PHOTO = getImageVariant("https://storage.googleapis.com/webild/users/user_3NYkl07BzgtbUl2D5iTPdsLFqJU/uploaded-1797478941197-55eeojxu.jpg", 800, "webp");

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
  const reduce = useReducedMotion();
  const kit = useKitMotion();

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
                <Media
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
            <Media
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
          {/* Static Portrait Photo Card */}
          <motion.div {...rise(0.1)} className="lg:col-span-5">
            <div className="kit-card relative overflow-hidden border border-border bg-card p-4 sm:p-6 shadow-xl">
              {/* Header metadata */}
              <div className="mb-4 flex items-center justify-between text-xs font-mono text-muted-foreground">
                <span className="text-accent font-semibold uppercase tracking-wider">Jack Davis // Portrait</span>
                <span>From the PNW</span>
              </div>

              {/* Photo frame */}
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[var(--radius-image)] bg-black/40 border border-border/40">
                <Media
                  src={USER_PHOTO}
                  alt="Jack Davis Photographer Portrait"
                  className="h-full w-full object-cover"
                />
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

              <div className="flex items-start gap-3.5 p-4 rounded-[var(--radius)] border border-border bg-card/50 backdrop-blur-xs sm:col-span-2">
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
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <a
                href="/about"
                className="btn-primary inline-flex items-center gap-2.5 px-6 py-3.5 font-mono text-xs uppercase tracking-wider font-semibold"
              >
                <Media
                  src={USER_PHOTO}
                  alt="Jack Davis"
                  className="size-5 rounded-full object-cover border border-background shrink-0"
                />
                <span>View Full About Me</span>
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
