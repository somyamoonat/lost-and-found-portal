import React, { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useMotionTemplate,
  useReducedMotion,
} from "motion/react";
import { durations, easings } from "@/motion/tokens";

interface InteractiveGridBgProps {
  /** Ref to the parent section that captures pointer coordinates */
  containerRef: React.RefObject<HTMLElement | null>;
}

/**
 * InteractiveGridBg:
 * Architectural cursor-reactive dot & crosshair grid inspired by Framer studio templates.
 * Uses Framer Motion values + springs so pointer tracking runs at 60fps without React re-renders.
 * Strictly flat geometric lines & dots — zero neon blobs, zero blur, zero gradient fills.
 */
export const InteractiveGridBg: React.FC<InteractiveGridBgProps> = ({ containerRef }) => {
  const shouldReduceMotion = useReducedMotion();
  const [isHovered, setIsHovered] = useState(false);
  const patternIdBase = useRef(`grid-base-${Math.random().toString(36).slice(2, 7)}`).current;
  const patternIdActive = useRef(`grid-active-${Math.random().toString(36).slice(2, 7)}`).current;

  const rawX = useMotionValue(-999);
  const rawY = useMotionValue(-999);

  // Damped studio spring for silky cursor follow
  const smoothX = useSpring(rawX, { stiffness: 280, damping: 32, mass: 0.4 });
  const smoothY = useSpring(rawY, { stiffness: 280, damping: 32, mass: 0.4 });

  // Subtle parallax offset for the active layer (max ±4px)
  const parallaxX = useMotionValue(0);
  const parallaxY = useMotionValue(0);
  const smoothParallaxX = useSpring(parallaxX, { stiffness: 180, damping: 28 });
  const smoothParallaxY = useSpring(parallaxY, { stiffness: 180, damping: 28 });

  // Visibility mask centered on cursor (pure alpha mask, not a color gradient)
  const maskImage = useMotionTemplate`radial-gradient(260px circle at ${smoothX}px ${smoothY}px, black 0%, rgba(0, 0, 0, 0.45) 45%, transparent 100%)`;

  useEffect(() => {
    const el = containerRef.current;
    if (!el || shouldReduceMotion) return;

    const handlePointerMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      rawX.set(x);
      rawY.set(y);

      // Subtle architectural parallax shift (-4px to +4px)
      const normX = (x / Math.max(rect.width, 1) - 0.5) * 2;
      const normY = (y / Math.max(rect.height, 1) - 0.5) * 2;
      parallaxX.set(normX * -4);
      parallaxY.set(normY * -4);

      if (!isHovered) setIsHovered(true);
    };

    const handlePointerLeave = () => {
      setIsHovered(false);
      parallaxX.set(0);
      parallaxY.set(0);
    };

    el.addEventListener("pointermove", handlePointerMove, { passive: true });
    el.addEventListener("pointerleave", handlePointerLeave);

    return () => {
      el.removeEventListener("pointermove", handlePointerMove);
      el.removeEventListener("pointerleave", handlePointerLeave);
    };
  }, [containerRef, isHovered, parallaxX, parallaxY, rawX, rawY, shouldReduceMotion]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* Layer 1: Quiet architectural dot & hairline grid */}
      <svg className="absolute inset-0 h-full w-full opacity-[0.55]">
        <defs>
          <pattern
            id={patternIdBase}
            width="32"
            height="32"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 32 0 L 0 0 0 32"
              fill="none"
              stroke="#EAE7E0"
              strokeWidth="1"
            />
            <circle cx="0" cy="0" r="1" fill="#C9C5BC" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternIdBase})`} />
      </svg>

      {/* Layer 2: Cursor-revealed Bosscoder Blue precision grid + crosshairs */}
      {!shouldReduceMotion && (
        <motion.div
          style={{
            WebkitMaskImage: maskImage,
            maskImage,
            x: smoothParallaxX,
            y: smoothParallaxY,
          }}
          animate={{ opacity: isHovered ? 1 : 0 }}
          transition={{ duration: durations.ui, ease: easings.out }}
          className="absolute -inset-2"
        >
          <svg className="h-full w-full">
            <defs>
              <pattern
                id={patternIdActive}
                width="32"
                height="32"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 32 0 L 0 0 0 32"
                  fill="none"
                  stroke="#1371FF"
                  strokeOpacity="0.22"
                  strokeWidth="1"
                />
                {/* Crisp + crosshair at intersections */}
                <path
                  d="M 0 -3 L 0 3 M -3 0 L 3 0"
                  stroke="#1371FF"
                  strokeOpacity="0.65"
                  strokeWidth="1"
                />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill={`url(#${patternIdActive})`} />
          </svg>
        </motion.div>
      )}
    </div>
  );
};
