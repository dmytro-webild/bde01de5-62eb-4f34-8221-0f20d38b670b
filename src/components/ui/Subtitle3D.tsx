import React, { useState, useEffect, useRef } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

interface Subtitle3DProps {
  text: string;
  className?: string;
}

export const Subtitle3D: React.FC<Subtitle3DProps> = ({ text, className }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [rotate, setRotate] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  // Clean trailing period if any
  const cleanText = text ? text.replace(/\.$/, "") : "";

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const mouseX = e.clientX - centerX;
      const mouseY = e.clientY - centerY;

      const rotX = (-mouseY / (window.innerHeight * 0.5)) * 14;
      const rotY = (mouseX / (window.innerWidth * 0.5)) * 18;

      setRotate({
        x: Math.max(-14, Math.min(14, rotX)),
        y: Math.max(-18, Math.min(18, rotY)),
      });
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  const shadowX = -rotate.y * 0.4;
  const shadowY = rotate.x * 0.4 + 2;

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="relative pointer-events-auto my-1 py-1 px-4 inline-block select-none"
      style={{ perspective: "1000px" }}
    >
      <div
        className={cn(
          "transition-transform duration-200 ease-out transform-gpu flex items-center justify-center",
          !isHovered && "animate-[float3d_6s_ease-in-out_infinite]"
        )}
        style={{
          transformStyle: "preserve-3d",
          transform: `rotateX(${rotate.x}deg) rotateY(${rotate.y}deg) translateZ(20px)`,
        }}
      >
        <span
          className={cn(
            "relative block text-balance italic font-medium text-[length:var(--text-h3)] md:text-[length:var(--text-h2)] tracking-[0.03em] transition-all duration-300",
            className
          )}
          style={{
            fontFamily: '"Cormorant Garamond", var(--font-heading), Georgia, serif',
            transformStyle: "preserve-3d",
            textShadow: `
              ${shadowX * 0.15}px ${shadowY * 0.15}px 0px color-mix(in srgb, var(--foreground) 95%, transparent),
              ${shadowX * 0.35 + 1}px ${shadowY * 0.35 + 1}px 0px color-mix(in srgb, var(--accent) 75%, transparent),
              ${shadowX * 0.65 + 2}px ${shadowY * 0.65 + 2}px 0px color-mix(in srgb, var(--muted-foreground) 65%, transparent),
              ${shadowX * 0.95 + 3}px ${shadowY * 0.95 + 3.5}px 0px color-mix(in srgb, var(--tint-1) 75%, transparent),
              ${shadowX * 1.25 + 4}px ${shadowY * 1.25 + 5}px 0px color-mix(in srgb, var(--secondary) 60%, transparent),
              ${shadowX * 1.55 + 5}px ${shadowY * 1.55 + 7}px 8px color-mix(in srgb, var(--background) 80%, transparent),
              ${shadowX * 1.85 + 6}px ${shadowY * 1.85 + 12}px 20px rgba(0, 0, 0, 0.75)
            `,
          }}
        >
          {/* Main 3D text surface with theme metallic gradient */}
          <span className="relative z-10 bg-gradient-to-b from-foreground via-[color-mix(in_srgb,var(--foreground)_85%,var(--accent))] to-[color-mix(in_srgb,var(--accent)_80%,var(--foreground))] bg-clip-text text-transparent drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)]">
            {cleanText}
          </span>

          {/* Elevated 3D highlight rim */}
          <span
            aria-hidden="true"
            className="absolute inset-0 z-20 pointer-events-none select-none text-foreground/40 mix-blend-overlay"
            style={{
              transform: "translateZ(4px)",
              fontFamily: '"Cormorant Garamond", var(--font-heading), Georgia, serif',
            }}
          >
            {cleanText}
          </span>

          {/* Deep 3D extrusion back shadow layer */}
          <span
            aria-hidden="true"
            className="absolute inset-0 z-0 pointer-events-none select-none text-card/80 blur-[2px]"
            style={{
              transform: `translate3d(${shadowX * 1.2}px, ${shadowY * 1.2 + 4}px, -15px)`,
              fontFamily: '"Cormorant Garamond", var(--font-heading), Georgia, serif',
            }}
          >
            {cleanText}
          </span>
        </span>
      </div>
    </div>
  );
};

export default Subtitle3D;
