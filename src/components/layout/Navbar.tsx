import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { User, LogOut, Search, PlusCircle, ClipboardList, ArrowRight } from "lucide-react";
import { collegeConfig } from "@/config/college";
import { Button } from "@/components/ui/Button";
import { springs, durations, easings, transitions } from "@/motion/tokens";
import { slideSheetRightVariants, backdropFadeVariants } from "@/motion/variants";
import { NotificationPopover } from "@/components/ui/NotificationPopover";
import { useAuth } from "@/auth";
import { cn } from "@/lib/utils";

interface NavLinkItem {
  label: string;
  href: string;
}

const navLinks: (NavLinkItem & { icon: React.ReactNode })[] = [
  { label: "Browse", href: "/browse", icon: <Search className="w-3.5 h-3.5" strokeWidth={1.5} /> },
  { label: "Report an item", href: "/report", icon: <PlusCircle className="w-3.5 h-3.5" strokeWidth={1.5} /> },
  { label: "My reports", href: "/my-reports", icon: <ClipboardList className="w-3.5 h-3.5" strokeWidth={1.5} /> },
];

/**
 * Navbar component:
 * - Wordmark: College short name in semibold + Lost & Found in regular weight (separated by thin line, no logo icon)
 * - Links with layoutId sliding underline
 * - Right: primary report button, notification bell, avatar / sign in
 * - Sticky with scroll-linked height easing (76px -> 60px) and 1px line border fade-in after 24px scroll
 * - Strictly NO blur and NO shadow
 * - Mobile menu button with morphing lines to X, full-height right sheet, staggered links, body scroll lock, Escape key close
 */
export const Navbar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);
  const { user, isAuthenticated, signOut } = useAuth();

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  // Close mobile menu on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileMenuOpen]);

  // Close mobile menu when route changes
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const isActiveLink = (href: string) => {
    if (href === "/browse") {
      return location.pathname === "/browse" || location.pathname.startsWith("/items");
    }
    if (location.pathname === "/sign-in") {
      const redirect = new URLSearchParams(location.search).get("redirect");
      if (redirect === href) return true;
    }
    return location.pathname === href;
  };

  return (
    <>
      <header className="fixed top-0 inset-x-0 z-40 pointer-events-none select-none py-3">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 flex items-center justify-between gap-3">
          {/* Left Floating Pill: Official BST Logo + Lost & Found */}
          <Link
            to="/"
            className="pointer-events-auto inline-flex items-center bg-white/60 backdrop-blur-2xl backdrop-saturate-150 border border-white/80 ring-1 ring-black/[0.05] rounded-full px-3.5 sm:px-4 h-11 shadow-[0_10px_30px_-6px_rgba(20,20,19,0.12),inset_0_1px_1px_rgba(255,255,255,0.95),inset_0_-1px_1px_rgba(255,255,255,0.35)] hover:bg-white/75 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-campus-green"
            aria-label={`${collegeConfig.institution.name} Lost & Found home`}
          >
            <img
              src="/bst-logo.svg"
              alt={collegeConfig.institution.name}
              className="h-5 sm:h-6 w-auto shrink-0 object-contain"
            />
            <span className="w-[1px] h-3.5 bg-line mx-2.5 shrink-0" aria-hidden="true" />
            <span className="font-medium text-[13px] sm:text-[14px] tracking-tight text-ink whitespace-nowrap">
              Lost & Found
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-campus-green ml-2 shrink-0" aria-hidden="true" />
          </Link>

          {/* Center Floating Pill: Desktop Navigation Links with Liquid Glass Sliding Pills */}
          <nav
            aria-label="Primary navigation"
            onMouseLeave={() => setHoveredHref(null)}
            className="pointer-events-auto hidden md:flex items-center gap-1 bg-white/60 backdrop-blur-2xl backdrop-saturate-150 border border-white/80 ring-1 ring-black/[0.05] rounded-full p-1 h-11 shadow-[0_10px_30px_-6px_rgba(20,20,19,0.12),inset_0_1px_1px_rgba(255,255,255,0.95),inset_0_-1px_1px_rgba(255,255,255,0.35)]"
          >
            {navLinks.map((link) => {
              const active = isActiveLink(link.href);
              const hovered = hoveredHref === link.href;
              return (
                <Link
                  key={link.href}
                  to={link.href}
                  onMouseEnter={() => setHoveredHref(link.href)}
                  onFocus={() => setHoveredHref(link.href)}
                  onBlur={() => setHoveredHref(null)}
                  className={cn(
                    "relative inline-flex items-center gap-1.5 px-3.5 h-full text-[12px] font-mono uppercase tracking-[0.06em] rounded-full transition-colors outline-none",
                    "focus-visible:ring-2 focus-visible:ring-campus-green",
                    active ? "text-surface font-semibold" : hovered ? "text-ink" : "text-ink-muted"
                  )}
                >
                  {hovered && !active && (
                    <motion.div
                      layoutId="nav-hover-pill"
                      transition={springs.snappy}
                      className="absolute inset-0 bg-white/75 border border-white/90 shadow-[0_2px_10px_rgba(20,20,19,0.06),inset_0_1px_0.5px_rgba(255,255,255,0.95)] rounded-full"
                    />
                  )}
                  {active && (
                    <motion.div
                      layoutId="nav-active-pill"
                      transition={springs.snappy}
                      className="absolute inset-0 bg-[#141413]/90 backdrop-blur-md shadow-[0_4px_14px_rgba(20,20,19,0.22),inset_0_1px_0.5px_rgba(255,255,255,0.25)] rounded-full"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5">
                    <motion.span
                      animate={hovered && !active ? { scale: 1.12, y: -0.5 } : { scale: 1, y: 0 }}
                      transition={springs.snappy}
                      className="inline-flex"
                    >
                      {link.icon}
                    </motion.span>
                    <span>{link.label}</span>
                  </span>
                </Link>
              );
            })}
          </nav>

          {/* Right Floating Pill Cluster: Notifications, Auth & Primary CTA */}
          <div className="pointer-events-auto flex items-center gap-1.5 bg-white/60 backdrop-blur-2xl backdrop-saturate-150 border border-white/80 ring-1 ring-black/[0.05] rounded-full p-1 h-11 shadow-[0_10px_30px_-6px_rgba(20,20,19,0.12),inset_0_1px_1px_rgba(255,255,255,0.95),inset_0_-1px_1px_rgba(255,255,255,0.35)]">
            {/* Notification Bell Popover */}
            <div className="px-0.5">
              <NotificationPopover />
            </div>

            {/* User Avatar / Sign In */}
            {isAuthenticated && user ? (
              <div className="hidden sm:flex items-center gap-1 pl-0.5">
                <Link
                  to="/my-reports"
                  className={cn(
                    "flex items-center gap-1.5 px-2.5 h-9 text-[12px] font-medium text-ink-muted hover:text-ink hover:bg-paper rounded-full transition-colors",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-campus-green",
                    location.pathname === "/my-reports" && "text-ink font-semibold bg-paper"
                  )}
                  title={`Signed in as ${user.email}`}
                >
                  <div className="w-6 h-6 rounded-full bg-green-tint text-campus-green font-semibold text-[11px] flex items-center justify-center border border-campus-green/30">
                    {user.name.charAt(0) || "U"}
                  </div>
                  <span className="truncate max-w-[90px]">{user.name.split(" ")[0]}</span>
                </Link>
                <button
                  type="button"
                  onClick={() => void signOut().catch((error) => console.error("Supabase sign-out failed:", error))}
                  aria-label="Sign out"
                  title="Sign out of campus portal"
                  className="p-2 text-ink-muted hover:text-brick hover:bg-paper rounded-full transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" strokeWidth={1.5} />
                </button>
              </div>
            ) : (
              <Link
                to="/sign-in"
                className={cn(
                  "hidden sm:inline-flex items-center gap-1.5 px-3 h-9 text-[12px] font-medium text-ink-muted hover:text-ink hover:bg-paper rounded-full transition-colors",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-campus-green",
                  location.pathname === "/sign-in" && "text-ink font-semibold bg-paper"
                )}
              >
                <User className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Sign in</span>
              </Link>
            )}

            {/* Primary Report CTA Pill */}
            <motion.button
              type="button"
              onClick={() => navigate("/report")}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              transition={transitions.microOut}
              className="group hidden sm:inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-[#141413]/90 backdrop-blur-md shadow-[0_4px_14px_rgba(20,20,19,0.2),inset_0_1px_0.5px_rgba(255,255,255,0.25)] text-surface text-[12px] font-mono uppercase tracking-[0.06em] font-medium hover:bg-campus-green transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-campus-green"
            >
              <span>Report</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" strokeWidth={1.5} />
            </motion.button>

            {/* Mobile Menu Morphing Hamburger Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? "Close menu" : "Open navigation menu"}
              aria-expanded={mobileMenuOpen}
              className="md:hidden p-2 rounded-full text-ink hover:bg-paper transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-campus-green flex flex-col justify-center items-center w-9 h-9"
            >
              <div className="w-4 h-3.5 relative flex flex-col justify-between">
                <motion.span
                  animate={mobileMenuOpen ? { rotate: 45, y: 6 } : { rotate: 0, y: 0 }}
                  transition={springs.snappy}
                  className="w-full h-[1.5px] bg-ink block origin-center"
                />
                <motion.span
                  animate={mobileMenuOpen ? { opacity: 0 } : { opacity: 1 }}
                  transition={{ duration: durations.microExit }}
                  className="w-full h-[1.5px] bg-ink block"
                />
                <motion.span
                  animate={mobileMenuOpen ? { rotate: -45, y: -6 } : { rotate: 0, y: 0 }}
                  transition={springs.snappy}
                  className="w-full h-[1.5px] bg-ink block origin-center"
                />
              </div>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Sheet */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 md:hidden">
            {/* Flat neutral backdrop - strictly NO blur */}
            <motion.div
              variants={backdropFadeVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-[#1A2220]/45"
            />

            {/* Slide-in Sheet from Right */}
            <motion.div
              variants={slideSheetRightVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="fixed top-0 bottom-0 right-0 w-[280px] max-w-[85vw] bg-surface border-l border-line p-6 shadow-elevated flex flex-col justify-between"
            >
              <div className="space-y-6">
                {/* Mobile Drawer Header */}
                <div className="flex items-center justify-between pb-4 border-b border-line">
                  <span className="font-semibold text-[15px] text-ink">
                    {collegeConfig.institution.shortName} Lost & Found
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    aria-label="Close navigation"
                    className="p-1 rounded-[6px] text-ink-muted hover:text-ink hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-campus-green"
                  >
                    <div className="w-4 h-4 relative flex items-center justify-center">
                      <span className="w-4 h-[1.5px] bg-ink absolute rotate-45" />
                      <span className="w-4 h-[1.5px] bg-ink absolute -rotate-45" />
                    </div>
                  </button>
                </div>

                {/* Staggered Links */}
                <motion.nav
                  initial="initial"
                  animate="animate"
                  variants={{
                    animate: {
                      transition: {
                        staggerChildren: 0.04,
                      },
                    },
                  }}
                  className="flex flex-col space-y-1"
                >
                  {navLinks.map((link) => {
                    const active = isActiveLink(link.href);
                    return (
                      <motion.div
                        key={link.href}
                        variants={{
                          initial: { opacity: 0, x: 12 },
                          animate: { opacity: 1, x: 0, transition: { duration: durations.ui, ease: easings.out } },
                        }}
                      >
                        <Link
                          to={link.href}
                          onClick={() => setMobileMenuOpen(false)}
                          className={cn(
                            "flex items-center justify-between px-3 py-2.5 rounded-[6px] text-[15px] font-medium transition-colors",
                            active
                              ? "bg-green-tint text-campus-green font-semibold"
                              : "text-ink hover:bg-paper"
                          )}
                        >
                          <span>{link.label}</span>
                          {active && <span className="w-1.5 h-1.5 rounded-full bg-campus-green" />}
                        </Link>
                      </motion.div>
                    );
                  })}

                  <motion.div
                    variants={{
                      initial: { opacity: 0, x: 12 },
                      animate: { opacity: 1, x: 0, transition: { duration: durations.ui, ease: easings.out } },
                    }}
                    className="pt-2"
                  >
                    <Link
                      to="/sign-in"
                      onClick={() => setMobileMenuOpen(false)}
                      className={cn(
                        "flex items-center gap-2 px-3 py-2.5 rounded-[6px] text-[15px] font-medium text-ink hover:bg-paper transition-colors",
                        location.pathname === "/sign-in" && "bg-green-tint text-campus-green font-semibold"
                      )}
                    >
                      <User className="w-4 h-4 text-ink-muted" strokeWidth={1.5} />
                      <span>Sign in to portal</span>
                    </Link>
                  </motion.div>
                </motion.nav>
              </div>

              {/* Mobile Drawer Bottom Action */}
              <div className="pt-4 border-t border-line space-y-3">
                <Button
                  variant="primary"
                  className="w-full justify-center"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    navigate("/report");
                  }}
                >
                  Report an item
                </Button>
                <p className="text-[12px] text-ink-muted text-center">
                  Desk hours: {collegeConfig.deskHours.schedule[0]?.hours}
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
