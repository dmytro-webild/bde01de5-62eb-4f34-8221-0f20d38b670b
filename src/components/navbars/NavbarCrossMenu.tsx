"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Menu, X } from "lucide-react";
import useMenuDialog from "@/components/kit/useMenuDialog";
import { useKitMotion } from "@/components/kit/kitMotion";
import Camera3DEmoji from "@/components/ui/Camera3DEmoji";
import Media from "@/components/kit/Media";
import { getImageVariant } from "@/utils/imageUtils";

type NavItem = { name: string; href: string; avatar?: string };
type Social = { label: string; href: string };

type NavbarCrossMenuProps = {
  brand?: string;
  logoSrc?: string;
  monogram?: string;
  navItems?: NavItem[];
  contactLabel?: string;
  contactHref?: string;
  socials?: Social[];
  menuText?: string;
  closeText?: string;
  introDelay?: number;
};

const DEFAULT_ITEMS: NavItem[] = [
  { name: "Work", href: "#work" },
  { name: "About", href: "#about" },
  { name: "Contact", href: "#contact" },
];

const useDarkUnder = (logoRef: RefObject<HTMLElement | null>, menuRef: RefObject<HTMLElement | null>) => {
  const [dark, setDark] = useState({ logo: false, menu: false });
  useEffect(() => {
    let observers: IntersectionObserver[] = [];
    const watch = () => {
      observers.forEach((o) => o.disconnect());
      const targets = document.querySelectorAll("[data-section], [data-section] > *, [data-tone='deep'], [data-nav-dark]");
      observers = (["logo", "menu"] as const).flatMap((key) => {
        const el = (key === "logo" ? logoRef : menuRef).current;
        if (!el) return [];
        const r = el.getBoundingClientRect();
        const x = Math.round(r.left + r.width / 2);
        const y = Math.round(r.top + r.height / 2);
        const hits = new Set<Element>();
        const io = new IntersectionObserver(
          (entries) => {
            entries.forEach((e) => (e.isIntersecting ? hits.add(e.target) : hits.delete(e.target)));
            let top: Element | undefined;
            hits.forEach((h) => {
              if (!top || top.compareDocumentPosition(h) & Node.DOCUMENT_POSITION_FOLLOWING) top = h;
            });
            const on = !!top?.matches("[data-tone='deep'], [data-nav-dark]");
            setDark((prev) => (prev[key] === on ? prev : { ...prev, [key]: on }));
          },
          { root: document, rootMargin: `${-y}px ${x + 1 - window.innerWidth}px ${y + 1 - window.innerHeight}px ${-x}px` },
        );
        targets.forEach((t) => io.observe(t));
        return [io];
      });
    };
    watch();
    window.addEventListener("resize", watch);
    return () => {
      observers.forEach((o) => o.disconnect());
      window.removeEventListener("resize", watch);
    };
  }, [logoRef, menuRef]);
  return dark;
};

const NavbarCrossMenu = ({
  brand = "Studio",
  logoSrc,
  monogram,
  navItems = DEFAULT_ITEMS,
  contactLabel = "hello@studio.com",
  contactHref = "mailto:hello@studio.com",
  socials = [],
  menuText = "Menu",
  closeText = "Close",
  introDelay,
}: NavbarCrossMenuProps) => {
  const reduce = useReducedMotion();
  const kit = useKitMotion();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLAnchorElement>(null);
  const menuRef = useRef<HTMLButtonElement>(null);
  const close = () => setOpen(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useMenuDialog(open, panelRef, close);
  const dark = useDarkUnder(logoRef, menuRef);
  const glyph = monogram ?? (Array.from(brand)[0] ?? "").toLowerCase();

  const rise = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: "1.5rem" },
          animate: { opacity: 1, y: "0rem" },
          transition: { duration: kit.base, ease: kit.ease, delay },
        };

  const intro = (offset: number) => (introDelay === undefined ? {} : rise(Math.max(introDelay, 0) + offset));

  return (
    <>
      <div
        aria-hidden="true"
        className={`fixed top-0 left-0 right-0 z-[75] h-[4.75rem] pointer-events-none transition-all duration-300 ${
          scrolled && !open
            ? "bg-background/90 backdrop-blur-md border-b border-border/50 shadow-sm"
            : "bg-transparent border-b border-transparent shadow-none"
        }`}
      />

      <a
        ref={logoRef}
        href="#"
        aria-label={brand}
        data-nav-chrome
        className={`fixed left-[var(--gutter)] top-[1.25rem] z-[80] flex h-[2.75rem] items-center transition-colors duration-500 max-w-[calc(100vw-var(--gutter)*2-7rem)] sm:max-w-none ${open ? "text-white" : dark.logo ? "text-deep-foreground" : "text-foreground"}`}
      >
        <motion.div {...intro(0)} className="flex items-center gap-2">
          {logoSrc ? (
            <img src={getImageVariant(logoSrc, 400, "webp")} alt={brand} decoding="async" className="h-[2rem] w-auto max-w-[8rem] object-contain" />
          ) : (
            <>
              <span className="sm:hidden flex flex-col justify-center text-left font-extrabold leading-[1.2] tracking-[0.16em] uppercase font-[family-name:'Syne',sans-serif] text-[clamp(10px,2.9vw,12px)]">
                {brand === "Jack Davis Photography" ? (
                  <>
                    <span className="block">JACK DAVIS</span>
                    <span className="block">PHOTOGRAPHY</span>
                  </>
                ) : (
                  <span className="block">{brand}</span>
                )}
              </span>
              <span className="hidden sm:block text-xs sm:text-sm font-extrabold leading-none tracking-[0.35em] sm:tracking-[0.45em] uppercase font-[family-name:'Syne',sans-serif]">
                {brand}
              </span>
            </>
          )}
        </motion.div>
      </a>

      <div
        data-nav-chrome
        className={`fixed right-[calc(var(--gutter)+7.5rem)] top-[1.25rem] z-[80] hidden sm:flex h-[2.75rem] items-center transition-colors duration-500 ${open ? "text-white" : dark.menu ? "text-deep-foreground" : "text-foreground"}`}
      >
        <motion.div {...intro(0.04)} className="flex items-center gap-2 bg-card/80 backdrop-blur-md px-3 py-1 rounded-full border border-border/80 shadow-xs text-foreground">
          <span className="font-label text-[length:var(--text-small)] font-bold tracking-widest uppercase">{glyph}</span>
          <Camera3DEmoji size="sm" />
        </motion.div>
      </div>

      <button
        ref={menuRef}
        type="button"
        data-nav-chrome
        aria-expanded={open}
        aria-label={open ? closeText : menuText}
        onClick={() => setOpen((value) => !value)}
        className={`fixed right-[var(--gutter)] top-[1.25rem] z-[80] flex min-h-[44px] min-w-[44px] h-[2.75rem] px-3.5 items-center justify-center gap-2 rounded-full border border-border/80 bg-card/80 backdrop-blur-md shadow-xs transition-all duration-300 hover:border-accent hover:scale-105 cursor-pointer ${open ? "text-white bg-card border-accent" : dark.menu ? "text-deep-foreground" : "text-foreground"}`}
      >
        <motion.div {...intro(0.08)} aria-hidden="true" className="flex items-center gap-2">
          {open ? (
            <>
              <X className="size-4 text-accent shrink-0" />
              <span className="font-mono text-xs font-bold uppercase tracking-wider">CLOSE</span>
            </>
          ) : (
            <>
              <Menu className="size-4 text-accent shrink-0" />
              <span className="font-mono text-xs font-bold uppercase tracking-wider">MENU</span>
            </>
          )}
        </motion.div>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            key="panel"
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label={menuText}
            initial={reduce ? { opacity: 0 } : { clipPath: "inset(0% 0% 100% 0%)" }}
            animate={reduce ? { opacity: 1 } : { clipPath: "inset(0% 0% 0% 0%)" }}
            exit={reduce ? { opacity: 0 } : { clipPath: "inset(0% 0% 100% 0%)" }}
            transition={{ duration: reduce ? 0.2 : kit.base, ease: kit.easeInOut }}
            className="fixed inset-0 z-[70] flex flex-col overflow-y-auto bg-[#0b0c10]/98 backdrop-blur-2xl border-b border-border/50 pb-[var(--gutter)] pt-[6rem] text-white lg:pt-[7rem]"
          >
            <nav aria-label="Main" className="mx-auto flex w-[var(--container)] flex-1 flex-col justify-center">
              <ul className="flex flex-col items-start">
                {navItems.map((item, i) => {
                  const isAbout = item.name.toLowerCase().includes("about");
                  const avatarSrc = item.avatar || (isAbout ? getImageVariant("https://storage.googleapis.com/webild/users/user_3NYkl07BzgtbUl2D5iTPdsLFqJU/uploaded-1797478941197-55eeojxu.jpg", 400, "webp") : undefined);
                  return (
                    <li key={`${i}-${item.href}`}>
                      <a href={item.href} onClick={close} className="block py-[0.1em] group min-h-[44px] flex items-center">
                        <motion.div
                          {...rise(0.3 + i * 0.06)}
                          className="flex items-center gap-3 sm:gap-4 text-[length:calc(var(--text-display)*0.62)] leading-[0.95] tracking-[var(--heading-tracking)] [font-weight:var(--heading-weight)] [overflow-wrap:anywhere] group-hover:text-accent transition-colors"
                        >
                          {avatarSrc && (
                            <Media
                              src={avatarSrc}
                              alt="Jack Davis face"
                              loading="lazy"
                              decoding="async"
                              className="size-8 sm:size-12 md:size-14 rounded-full object-cover border-2 border-accent/60 shadow-sm shrink-0 transition-transform duration-300 group-hover:scale-110"
                            />
                          )}
                          <span>{item.name}</span>
                        </motion.div>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <motion.div
              {...rise(0.3 + navItems.length * 0.06)}
              className="mx-auto mt-[2.5rem] flex w-[var(--container)] flex-col gap-[1rem] border-t border-white/15 pt-[1.25rem] lg:flex-row lg:items-center lg:justify-between text-muted-foreground"
            >
              <a href={contactHref} onClick={close} className="text-[length:var(--text-body-lg)] leading-[1.2] [overflow-wrap:anywhere] text-white hover:text-accent transition-colors min-h-[44px] inline-flex items-center">
                {contactLabel}
              </a>
              {socials.length > 0 && (
                <div className="flex flex-wrap items-center gap-[1.25rem]">
                  {socials.map((social, i) => (
                    <a
                      key={`${social.label}-${i}`}
                      href={social.href}
                      target={social.href.startsWith("http") ? "_blank" : undefined}
                      rel={social.href.startsWith("http") ? "noopener noreferrer" : undefined}
                      className="text-[length:var(--text-small)] font-medium leading-none text-zinc-300 hover:text-accent transition-colors py-2 min-h-[44px] inline-flex items-center"
                    >
                      {social.label}
                    </a>
                  ))}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default NavbarCrossMenu;
