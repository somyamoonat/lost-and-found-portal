import React from "react";
import { motion } from "motion/react";
import { MapPin, Clock, Phone, IdCard, ShieldCheck } from "lucide-react";
import { collegeConfig } from "@/config/college";
import { durations } from "@/motion/tokens";

export function getDeskStatus(date: Date = new Date()): {
  isOpen: boolean;
  statusText: string;
} {
  const dayIndex = date.getDay();
  const hour = date.getHours() + date.getMinutes() / 60;

  if (dayIndex >= 1 && dayIndex <= 4) {
    if (hour >= 8.5 && hour < 18) {
      return { isOpen: true, statusText: "Open until 6:00 pm" };
    }
  } else if (dayIndex === 5) {
    if (hour >= 8.5 && hour < 17) {
      return { isOpen: true, statusText: "Open until 5:00 pm" };
    }
  } else if (dayIndex === 6) {
    if (hour >= 10 && hour < 14) {
      return { isOpen: true, statusText: "Open until 2:00 pm" };
    }
  }

  if (dayIndex === 0) {
    return { isOpen: false, statusText: "Opens Monday at 8:30 am" };
  } else if (dayIndex === 6 && hour >= 14) {
    return { isOpen: false, statusText: "Opens Monday at 8:30 am" };
  } else if (dayIndex === 5 && hour >= 17) {
    return { isOpen: false, statusText: "Opens tomorrow at 10:00 am" };
  } else if (hour < 8.5) {
    return { isOpen: false, statusText: "Opens today at 8:30 am" };
  } else {
    return { isOpen: false, statusText: "Opens tomorrow at 8:30 am" };
  }
}

export const CollectionDesk: React.FC = () => {
  const { isOpen, statusText } = getDeskStatus();

  return (
    <section className="space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-line">
        <div className="space-y-1">
          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted block">
            (05) — Physical Collection
          </span>
          <h2 className="font-display text-[36px] sm:text-[48px] leading-[0.95] text-ink uppercase">
            Student Services desk
          </h2>
        </div>

        <div className="inline-flex items-center gap-2 self-start sm:self-auto bg-paper px-3 py-1.5 rounded-[4px] border border-line">
          <motion.span
            animate={isOpen ? { opacity: [1, 0.35, 1] } : { opacity: 1 }}
            transition={
              isOpen
                ? {
                    duration: durations.pulse,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }
                : undefined
            }
            className={`w-2 h-2 rounded-full shrink-0 ${
              isOpen ? "bg-campus-green" : "bg-slate"
            }`}
          />
          <span className="text-[12px] font-semibold text-ink font-mono">
            {statusText}
          </span>
        </div>
      </div>

      {/* Architectural 5 : 7 Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left 5 Columns: Deep Bosscoder Navy Panel */}
        <div className="lg:col-span-5 bg-[#08143D] text-[#E2E8F0] rounded-[6px] p-6 sm:p-8 flex flex-col justify-between space-y-8 border border-[#162766]">
          <div className="space-y-4">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#98A8D4]">
              <MapPin className="w-3.5 h-3.5 text-campus-green" strokeWidth={1.5} />
              <span>{collegeConfig.institution.campus}</span>
            </span>

            <div>
              <h3 className="font-display text-[32px] leading-[0.95] text-white uppercase">
                {collegeConfig.contact.deskLocation}
              </h3>
              <p className="text-[14px] text-[#CBD5E1] mt-1">
                {collegeConfig.contact.room}
              </p>
              <p className="text-[13px] text-[#98A8D4] mt-3 leading-relaxed">
                {collegeConfig.institution.address}
              </p>
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-[#162766]">
            <div className="flex items-center gap-2.5 text-[13px]">
              <Phone className="w-4 h-4 text-campus-green shrink-0" strokeWidth={1.5} />
              <span className="font-mono font-medium text-white">
                {collegeConfig.contact.phone}
              </span>
            </div>
            <div className="flex items-start gap-2.5 text-[13px] text-[#98A8D4]">
              <IdCard className="w-4 h-4 text-campus-green shrink-0 mt-0.5" strokeWidth={1.5} />
              <span className="leading-snug">
                Bring your BST student ID or government photo ID to collect verified property.
              </span>
            </div>
          </div>
        </div>

        {/* Right 7 Columns: Clean Schedule & 90-Day Retention */}
        <div className="lg:col-span-7 bg-paper border border-line rounded-[6px] p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-ink" strokeWidth={1.5} />
                <h3 className="text-[14px] font-semibold text-ink uppercase tracking-wider font-mono">
                  Operating hours
                </h3>
              </div>
              <span className="font-mono text-[11px] text-ink-muted">IST · Bengaluru</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-[12px]">
              {collegeConfig.deskHours.schedule.map((item) => (
                <div
                  key={item.day}
                  className="p-3 bg-surface rounded-[4px] border border-line flex flex-col justify-between gap-1"
                >
                  <span className={item.isOpen ? "font-semibold text-ink" : "text-ink-muted font-medium"}>
                    {item.day}
                  </span>
                  <span className={item.isOpen ? "text-campus-green font-mono text-[11px]" : "text-brick font-mono text-[11px]"}>
                    {item.hours}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-5 border-t border-line space-y-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-ink" strokeWidth={1.5} />
              <h3 className="text-[14px] font-semibold text-ink uppercase tracking-wider font-mono">
                90-day custody retention
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-[12px]">
              <div className="p-3 rounded-[4px] bg-surface border border-line space-y-1">
                <span className="font-mono font-semibold text-campus-green block">Days 1 – 30</span>
                <p className="text-ink-muted leading-snug">Primary intake hold for active matching.</p>
              </div>
              <div className="p-3 rounded-[4px] bg-surface border border-line space-y-1">
                <span className="font-mono font-semibold text-ink block">Days 31 – 90</span>
                <p className="text-ink-muted leading-snug">Secondary vault storage with staff review.</p>
              </div>
              <div className="p-3 rounded-[4px] bg-surface border border-line space-y-1">
                <span className="font-mono font-semibold text-brick block">Day 91+</span>
                <p className="text-ink-muted leading-snug">Donated or securely disposed per policy.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
