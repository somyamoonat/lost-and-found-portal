import React from "react";
import { motion, useScroll, useSpring } from "motion/react";
import { springs } from "@/motion/tokens";

interface ProtocolPhase {
  num: string;
  title: string;
  summary: string;
  rule: string;
}

const phases: ProtocolPhase[] = [
  {
    num: "NO. 01",
    title: "Physical intake",
    summary:
      "Surrendered items are logged within two hours, photographed internally, and stored at P3 Building Student Services.",
    rule: "Private marks withheld",
  },
  {
    num: "NO. 02",
    title: "Registry match",
    summary:
      "Lost filings are cross-referenced twice daily by category, brand, and campus zone for fast matching.",
    rule: "Campus email alerts",
  },
  {
    num: "NO. 03",
    title: "Blind audit",
    summary:
      "Claimants share one identifying detail only the owner knows—lock screen, serial number, or contents.",
    rule: "Verified by staff",
  },
  {
    num: "NO. 04",
    title: "Desk release",
    summary:
      "Verified articles are released in person at P3 Building Ground Floor with your BST student or government ID.",
    rule: "90-day archive",
  },
];

export const HowItWorks: React.FC = () => {
  const containerRef = React.useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 85%", "end 65%"],
  });

  const smoothProgress = useSpring(scrollYProgress, springs.soft);

  return (
    <section ref={containerRef} className="space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-line">
        <div className="space-y-1">
          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted block">
            (04) — Custody Protocol
          </span>
          <h2 className="font-display text-[36px] sm:text-[48px] leading-[0.95] text-ink uppercase">
            How recovery works
          </h2>
        </div>
        <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
          P3 Building · Standard Operating Procedure
        </span>
      </div>

      {/* Scroll-linked progress hairline */}
      <div className="relative w-full h-[2px] bg-line overflow-hidden">
        <motion.div
          style={{ scaleX: smoothProgress, transformOrigin: "left" }}
          className="absolute inset-y-0 left-0 bg-ink"
        />
      </div>

      {/* 4-Column Architectural Index (Ateliers NO. 01 - NO. 04 style) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-0 lg:divide-x lg:divide-line">
        {phases.map((item, idx) => (
          <div
            key={item.num}
            className={`flex flex-col justify-between space-y-6 ${
              idx === 0 ? "lg:pr-8" : idx === 3 ? "lg:pl-8" : "lg:px-8"
            }`}
          >
            <div className="space-y-3">
              <span className="font-mono text-[11px] tracking-wider text-campus-green block">
                {item.num}
              </span>
              <h3 className="font-display text-[28px] leading-[0.98] text-ink uppercase">
                {item.title}
              </h3>
              <p className="text-[13px] text-ink-muted leading-relaxed">
                {item.summary}
              </p>
            </div>

            <div className="pt-3 border-t border-line font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              {item.rule}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
