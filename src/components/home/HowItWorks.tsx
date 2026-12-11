import React from "react";
import { motion, useScroll, useSpring } from "motion/react";
import { transitions, springs } from "@/motion/tokens";

interface ProtocolPhase {
  num: string;
  title: string;
  summary: string;
  rule: string;
}

const phases: ProtocolPhase[] = [
  {
    num: "01",
    title: "Physical intake",
    summary:
      "Surrendered items are logged within two hours, photographed internally, and stored at Tower C Student Services.",
    rule: "Private marks stay hidden",
  },
  {
    num: "02",
    title: "Registry match",
    summary:
      "Lost filings are cross-referenced twice daily by category, brand, and campus zone for fast matching.",
    rule: "Instant campus email alerts",
  },
  {
    num: "03",
    title: "Blind verification",
    summary:
      "Claimants share one identifying detail only the owner knows—lock screen, serial number, or contents.",
    rule: "Verified by staff attendants",
  },
  {
    num: "04",
    title: "Desk handover",
    summary:
      "Verified articles are released in person at Tower C Ground Floor with your BST student or government ID.",
    rule: "90-day custody archive",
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
    <section ref={containerRef} className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-[12px] font-semibold text-campus-green block mb-1">
            Custody workflow
          </span>
          <h2 className="text-[28px] sm:text-[34px] font-semibold tracking-[-0.025em] text-ink">
            How recovery works
          </h2>
        </div>
        <span className="text-[13px] text-ink-muted">
          Four verified steps from intake to release
        </span>
      </div>

      {/* Scroll-linked progress hairline */}
      <div className="relative w-full h-[2px] bg-line rounded-full overflow-hidden">
        <motion.div
          style={{ scaleX: smoothProgress, transformOrigin: "left" }}
          className="absolute inset-y-0 left-0 bg-campus-green rounded-full"
        />
      </div>

      {/* 4-Column Editorial Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {phases.map((item) => (
          <motion.div
            key={item.num}
            whileHover={{ y: -3 }}
            transition={transitions.microOut}
            className="bg-surface border border-line rounded-[12px] p-5 shadow-subtle flex flex-col justify-between space-y-6 hover:border-campus-green/50 transition-colors"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[22px] font-bold tracking-tight text-campus-green">
                  {item.num}
                </span>
                <span className="text-[11px] font-medium text-ink-muted bg-paper px-2 py-0.5 rounded-full border border-line">
                  {item.rule}
                </span>
              </div>

              <h3 className="text-[17px] font-semibold text-ink leading-snug">
                {item.title}
              </h3>
              <p className="text-[13px] text-ink-muted leading-relaxed">
                {item.summary}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
};
