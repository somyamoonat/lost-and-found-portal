import React from "react";
import { motion } from "motion/react";
import { MapPin, Clock, Phone, IdCard, ShieldCheck } from "lucide-react";
import { collegeConfig } from "@/config/college";
import { durations } from "@/motion/tokens";

export function getDeskStatus(date: Date = new Date()): {
  isOpen: boolean;
  statusText: string;
} {
  const dayIndex = date.getDay(); // 0 = Sun, 1 = Mon ... 6 = Sat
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
    <section className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-[12px] font-semibold text-campus-green block mb-1">
            Physical collection
          </span>
          <h2 className="text-[28px] sm:text-[34px] font-semibold tracking-[-0.025em] text-ink">
            Student Services collection desk
          </h2>
        </div>

        <div className="inline-flex items-center gap-2 self-start sm:self-auto bg-surface px-3 py-1.5 rounded-full border border-line shadow-subtle">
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

      {/* High-contrast 5 : 7 Editorial Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left 5 Columns: Dark Navy Location & ID Card */}
        <div className="lg:col-span-5 bg-[#08143D] text-surface border border-[#162766] rounded-[14px] p-6 sm:p-7 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#7EB3FF]">
              <MapPin className="w-4 h-4" strokeWidth={1.5} />
              <span>{collegeConfig.institution.campus}</span>
            </span>

            <div>
              <h3 className="text-[22px] font-semibold text-surface leading-snug">
                {collegeConfig.contact.deskLocation}
              </h3>
              <p className="text-[14px] text-[#98A8D4] mt-1">
                {collegeConfig.contact.room}
              </p>
              <p className="text-[13px] text-[#98A8D4]/90 mt-3 leading-relaxed">
                {collegeConfig.institution.address}
              </p>
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-[#1E3278]">
            <div className="flex items-center gap-2.5 text-[13px]">
              <Phone className="w-4 h-4 text-[#7EB3FF] shrink-0" strokeWidth={1.5} />
              <span className="font-mono font-medium text-surface">
                {collegeConfig.contact.phone}
              </span>
            </div>
            <div className="flex items-start gap-2.5 text-[13px] text-[#B4C2E6]">
              <IdCard className="w-4 h-4 text-[#7EB3FF] shrink-0 mt-0.5" strokeWidth={1.5} />
              <span className="leading-snug">
                Bring your BST student ID or government photo ID to collect verified property.
              </span>
            </div>
          </div>
        </div>

        {/* Right 7 Columns: Clean White Schedule & 90-Day Retention */}
        <div className="lg:col-span-7 bg-surface border border-line rounded-[14px] p-6 sm:p-7 shadow-subtle flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-campus-green" strokeWidth={1.5} />
                <h3 className="text-[15px] font-semibold text-ink">Desk hours</h3>
              </div>
              <span className="text-[12px] text-ink-muted">IST (Bengaluru)</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[12px]">
              {collegeConfig.deskHours.schedule.map((item) => (
                <div
                  key={item.day}
                  className="p-2.5 bg-paper rounded-[8px] border border-line flex flex-col justify-between gap-1"
                >
                  <span className={item.isOpen ? "font-semibold text-ink" : "text-ink-muted font-medium"}>
                    {item.day}
                  </span>
                  <span className={item.isOpen ? "text-campus-green font-medium" : "text-brick font-medium"}>
                    {item.hours}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-line space-y-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-campus-green" strokeWidth={1.5} />
              <h3 className="text-[15px] font-semibold text-ink">90-day custody retention</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-[12px]">
              <div className="p-3 rounded-[8px] bg-paper border border-line space-y-1">
                <span className="font-mono font-semibold text-campus-green block">Days 1 – 30</span>
                <p className="text-ink-muted leading-snug">Primary intake hold for active matching.</p>
              </div>
              <div className="p-3 rounded-[8px] bg-paper border border-line space-y-1">
                <span className="font-mono font-semibold text-ink block">Days 31 – 90</span>
                <p className="text-ink-muted leading-snug">Secondary vault storage with staff review.</p>
              </div>
              <div className="p-3 rounded-[8px] bg-paper border border-line space-y-1">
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
