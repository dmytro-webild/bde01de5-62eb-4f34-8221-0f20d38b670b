import React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

interface Subtitle3DProps {
  text: string;
  className?: string;
}

export const Subtitle3D: React.FC<Subtitle3DProps> = ({ text, className }) => {
  // Clean trailing period if any
  const cleanText = text ? text.replace(/\.$/, "") : "";

  return (
    <div className="relative pointer-events-auto my-2 py-1 px-4 inline-block select-none">
      <p
        className={cn(
          "text-balance italic font-normal text-[length:var(--text-h3)] md:text-[length:var(--text-h2)] tracking-[0.06em] text-foreground/90 transition-colors duration-300 drop-shadow-sm",
          className
        )}
        style={{
          fontFamily: '"Bodoni Moda", "Cormorant Garamond", Georgia, serif',
        }}
      >
        {cleanText}
      </p>
    </div>
  );
};

export default Subtitle3D;
