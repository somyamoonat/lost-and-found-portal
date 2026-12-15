import React from "react";
import { Link } from "react-router-dom";
import { ArrowUp } from "lucide-react";
import { collegeConfig } from "@/config/college";

/**
 * Architectural gallery footer inspired by Ateliers:
 * Deep charcoal canvas (#141413) with crisp hairline dividers, structured directory,
 * P3 Building campus address, operating hours, and Back to top control.
 */
export const Footer: React.FC = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="bg-[#141413] text-[#F5F3EE] mt-auto border-t border-[#2A2926]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12">
          {/* Left 4 Cols: Monumental Statement & Campus Identity */}
          <div className="md:col-span-4 space-y-5">
            <div>
              <h2 className="font-display text-[36px] leading-[0.95] tracking-tight text-white">
                BUILT FOR SAFE
                <br />
                RECOVERY
              </h2>
              <p className="text-[13px] text-[#A8A49B] mt-3 leading-relaxed max-w-[34ch]">
                Official lost-and-found repository for {collegeConfig.institution.name} at {collegeConfig.institution.campus}.
              </p>
            </div>

            <div className="pt-2 text-[12px] text-[#8E8A81] leading-relaxed">
              Articles unclaimed after 90 days are donated or securely disposed in accordance with campus policy.
            </div>
          </div>

          {/* Middle 4 Cols: Directory Columns */}
          <div className="md:col-span-4 grid grid-cols-2 gap-6 text-[13px]">
            <div className="space-y-3">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#8E8A81] block">
                Repository
              </span>
              <nav className="flex flex-col space-y-2">
                <Link to="/browse" className="text-[#E5E2DC] hover:text-[#1371FF] transition-colors">
                  Browse items
                </Link>
                <Link to="/report" className="text-[#E5E2DC] hover:text-[#1371FF] transition-colors">
                  Report an item
                </Link>
                <Link to="/my-reports" className="text-[#E5E2DC] hover:text-[#1371FF] transition-colors">
                  My reports
                </Link>
              </nav>
            </div>

            <div className="space-y-3">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#8E8A81] block">
                Operations
              </span>
              <nav className="flex flex-col space-y-2">
                <Link to="/admin" className="text-[#E5E2DC] hover:text-[#1371FF] transition-colors">
                  Staff console
                </Link>
                <Link to="/sign-in" className="text-[#E5E2DC] hover:text-[#1371FF] transition-colors">
                  Campus sign in
                </Link>
                <Link to="/styleguide" className="text-[#E5E2DC] hover:text-[#1371FF] transition-colors">
                  Design system
                </Link>
              </nav>
            </div>
          </div>

          {/* Right 4 Cols: Visit & Contact */}
          <div className="md:col-span-4 space-y-3 text-[13px]">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#8E8A81] block">
              Visit the desk
            </span>
            <div className="space-y-1.5 text-[#E5E2DC] leading-relaxed">
              <p className="font-medium text-white">
                {collegeConfig.contact.deskLocation} — {collegeConfig.contact.room}
              </p>
              <p className="text-[#A8A49B] text-[12px]">
                {collegeConfig.institution.address}
              </p>
              <p className="pt-1 font-mono text-[12px] text-[#E5E2DC]">
                {collegeConfig.contact.phone} · {collegeConfig.contact.email}
              </p>
              <p className="text-[12px] text-[#8E8A81]">
                Mon – Fri 08:30 – 18:00 · Sat 10:00 – 14:00 · Sun Closed
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Back to Top */}
        <div className="pt-8 mt-12 border-t border-[#2A2926] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-[12px] text-[#8E8A81]">
          <span>
            © {new Date().getFullYear()} {collegeConfig.institution.name}. All rights reserved.
          </span>
          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#E5E2DC] hover:text-white transition-colors cursor-pointer self-start sm:self-auto"
          >
            <span>Back to top</span>
            <ArrowUp className="w-3.5 h-3.5" strokeWidth={1.5} />
          </button>
        </div>
      </div>
    </footer>
  );
};
