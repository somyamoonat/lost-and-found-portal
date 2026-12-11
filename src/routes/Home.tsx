import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import {
  Search,
  ArrowRight,
  ArrowUpRight,
  Plus,
  MapPin,
  Clock,
  ShieldCheck,
} from "lucide-react";
import { collegeConfig } from "@/config/college";
import { api } from "@/data/api";
import { type Item } from "@/data/items";
import { subscribeToNewItems } from "@/data/realtime";
import { getCategoryIcon } from "@/components/ui/ItemCard";
import { StatusChip } from "@/motion/StatusChip";
import { HowItWorks } from "@/components/home/HowItWorks";
import { CollectionDesk } from "@/components/home/CollectionDesk";
import { Skeleton } from "@/motion/Skeleton";
import { Reveal } from "@/motion/Reveal";
import { InteractiveGridBg } from "@/motion/InteractiveGridBg";
import { easings, durations, delays, transitions } from "@/motion/tokens";

const quickPicks = [
  { label: "Hostel keys", count: 12, query: "Keys" },
  { label: "Student IDs", count: 8, query: "ID card" },
  { label: "Phones & earbuds", count: 15, query: "Phone" },
  { label: "Backpacks", count: 7, query: "Backpack" },
  { label: "Calculators", count: 6, query: "Calculator" },
  { label: "Water bottles", count: 18, query: "Water bottle" },
];

export const Home: React.FC = () => {
  const navigate = useNavigate();
  const heroRef = useRef<HTMLElement>(null);

  // Search state
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  // Live "Handed in today" panel state
  const [todayItems, setTodayItems] = useState<Item[]>([]);
  const [newlyAddedId, setNewlyAddedId] = useState<string | null>(null);

  // Recently found items state
  const [recentItems, setRecentItems] = useState<Item[]>([]);
  const [loadingRecent, setLoadingRecent] = useState(true);
  const [hasError, setHasError] = useState(false);

  // Initial data loading
  useEffect(() => {
    let isMounted = true;

    async function loadData() {
      try {
        const [today, recent] = await Promise.all([
          api.getHandedInToday(),
          api.getRecentFound(),
        ]);
        if (isMounted) {
          setTodayItems(today);
          setRecentItems(recent);
          setLoadingRecent(false);
        }
      } catch (err) {
        console.error("Failed to load home page data:", err);
        if (isMounted) {
          setLoadingRecent(false);
          setHasError(true);
        }
      }
    }

    loadData();
    return () => {
      isMounted = false;
    };
  }, []);

  // Realtime: subscribe to items inserts. New item animates into "Handed in today"
  useEffect(() => {
    const unsubscribe = subscribeToNewItems((newItem: Item) => {
      if (newItem.type === "found") {
        setNewlyAddedId(newItem.id);
        setTodayItems((prev) => [newItem, ...prev.filter((i) => i.id !== newItem.id).slice(0, 3)]);
        setTimeout(() => {
          setNewlyAddedId(null);
        }, 1200);
      }
    });

    return () => {
      unsubscribe();
    };
  }, []);

  // Handle Search Submission
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set("q", searchQuery.trim());
    if (selectedCategory !== "all") params.set("category", selectedCategory);
    navigate(`/browse?${params.toString()}`);
  };

  const handleQuickPick = (query: string) => {
    setSearchQuery(query);
    navigate(`/browse?q=${encodeURIComponent(query)}`);
  };

  // Simulate new item intake for testing layout glide animation and 1.2s amber outline
  const handleSimulateNewIntake = () => {
    const randomNum = Math.floor(Math.random() * 800) + 2100;
    const newItem: Item = {
      id: String(randomNum),
      refCode: `LF-${randomNum}`,
      type: "found",
      title: "Stainless travel tumbler (matte black)",
      category: "bottles-mugs",
      location: collegeConfig.buildings[0]?.name || "Tower C — Academic & Smart Classrooms",
      buildingCode: collegeConfig.buildings[0]?.code || "TWC",
      occurredAt: new Date().toISOString(),
      status: "open",
      photo: null,
      description: `Just handed in to ${collegeConfig.contact.room}.`,
      timeAgo: "Just now",
    };

    setNewlyAddedId(newItem.id);
    setTodayItems((prev) => [newItem, ...prev.slice(0, 3)]);

    // 1.2s amber outline fade out
    setTimeout(() => {
      setNewlyAddedId(null);
    }, 1200);
  };

  return (
    <div className="pb-24">
      {/* =========================================================================
          SECTION 1: EDITORIAL STUDIO HERO (Centered, Wide, Cursor-Reactive)
          ========================================================================= */}
      <section
        ref={heroRef}
        className="relative overflow-hidden bg-surface border-b border-line pt-14 pb-16 sm:pt-20 sm:pb-24"
      >
        <InteractiveGridBg containerRef={heroRef} />

        <div className="relative z-10 max-w-[1040px] mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8">
          {/* Minimal Studio Pill */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: durations.ui, ease: easings.out }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface border border-line shadow-subtle text-[12px] font-medium text-ink-muted"
          >
            <span className="w-2 h-2 rounded-full bg-campus-green" />
            <span>
              {collegeConfig.institution.name} · {collegeConfig.institution.campus}
            </span>
          </motion.div>

          {/* Editorial Two-Line Masked Display Headline */}
          <div className="space-y-1">
            <div className="overflow-hidden">
              <motion.h1
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                transition={{
                  duration: durations.page,
                  ease: easings.out,
                  delay: 0.0,
                }}
                className="text-[clamp(2.5rem,6vw,4.75rem)] font-bold tracking-[-0.035em] leading-[1.03] text-ink"
              >
                Lost something on campus?
              </motion.h1>
            </div>
            <div className="overflow-hidden">
              <motion.h1
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                transition={{
                  duration: durations.page,
                  ease: easings.out,
                  delay: delays.headlineStagger,
                }}
                className="text-[clamp(2.5rem,6vw,4.75rem)] font-bold tracking-[-0.035em] leading-[1.03] text-campus-green"
              >
                Check if it's already handed in.
              </motion.h1>
            </div>
          </div>

          {/* Concise Editorial Subline */}
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: durations.step, ease: easings.out, delay: 0.16 }}
            className="text-[16px] sm:text-[18px] text-ink-muted max-w-[54ch] mx-auto leading-relaxed"
          >
            Search live surrendered property logged at Tower C Student Services, verify ownership with private details, and collect with your campus ID.
          </motion.p>

          {/* Centered Command Search Bar */}
          <motion.form
            onSubmit={handleSearchSubmit}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: durations.step,
              ease: easings.out,
              delay: 0.22,
            }}
            className="max-w-[760px] mx-auto space-y-4"
          >
            <div className="h-14 sm:h-[60px] bg-surface rounded-[10px] border border-line shadow-elevated flex items-center transition-colors focus-within:border-campus-green focus-within:ring-2 focus-within:ring-campus-green focus-within:ring-offset-2">
              <div className="pl-4 sm:pl-5 pr-2 text-ink-muted shrink-0 pointer-events-none">
                <Search className="w-5 h-5" strokeWidth={1.5} />
              </div>

              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search item, brand, building, or LF-2041..."
                aria-label="Search lost and found items"
                className="flex-1 h-full px-2 text-[15px] text-ink placeholder:text-ink-muted/65 bg-transparent outline-none min-w-0"
              />

              <div className="w-[1px] h-7 bg-line shrink-0 hidden sm:block" />

              <div className="shrink-0 hidden sm:block px-1">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  aria-label="Filter by category"
                  className="h-10 px-3 text-[13px] font-medium text-ink bg-transparent outline-none cursor-pointer hover:text-campus-green"
                >
                  <option value="all">All categories</option>
                  {collegeConfig.categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="pr-1.5 sm:pr-2 shrink-0">
                <button
                  type="submit"
                  className="h-10 sm:h-11 px-4 sm:px-5 bg-campus-green text-surface rounded-[7px] text-[14px] font-medium hover:bg-[#0B4499] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-campus-green cursor-pointer shrink-0 inline-flex items-center gap-1.5"
                >
                  <span>Search</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                </button>
              </div>
            </div>

            {/* Centered Quick-Pick Chips */}
            <motion.div
              initial="initial"
              animate="animate"
              variants={{
                animate: {
                  transition: {
                    staggerChildren: 0.04,
                    delayChildren: 0.3,
                  },
                },
              }}
              className="flex flex-wrap items-center justify-center gap-2 pt-1"
            >
              {quickPicks.map((chip) => (
                <motion.button
                  key={chip.label}
                  type="button"
                  variants={{
                    initial: { opacity: 0, y: 6 },
                    animate: {
                      opacity: 1,
                      y: 0,
                      transition: { duration: durations.uiExit, ease: easings.out },
                    },
                  }}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  transition={transitions.microOut}
                  onClick={() => handleQuickPick(chip.query)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium bg-surface text-ink border border-line rounded-full hover:border-campus-green hover:text-campus-green transition-colors cursor-pointer select-none shadow-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-campus-green"
                >
                  <span>{chip.label}</span>
                  <span className="font-mono text-[10px] text-ink-muted">
                    {chip.count}
                  </span>
                </motion.button>
              ))}
            </motion.div>
          </motion.form>
        </div>
      </section>

      {/* =========================================================================
          SECTION 2: DARK NAVY STUDIO SHOWCASE BAND
          High-contrast Bosscoder Navy (#08143D) bento pairing live intake feed
          with featured custody showcase (inspired by Framer dark showcase cards).
          ========================================================================= */}
      <section className="bg-[#08143D] text-surface py-16 sm:py-20 border-b border-[#162766]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Section Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 text-[12px] font-medium text-[#7EB3FF]">
                <span className="w-2 h-2 rounded-full bg-[#1371FF] animate-pulse" />
                <span>Live intake showcase · {collegeConfig.contact.deskLocation}</span>
              </div>
              <h2 className="text-[28px] sm:text-[36px] font-semibold tracking-[-0.025em] leading-tight text-surface">
                Handed in today
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleSimulateNewIntake}
                title="Simulate intake arrival at custody desk"
                className="inline-flex items-center gap-1.5 text-[12px] font-medium text-surface bg-[#10225E] px-3 py-2 rounded-[7px] border border-[#243B87] hover:border-[#1371FF] hover:bg-[#152B75] transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-[#7EB3FF]" strokeWidth={1.5} />
                <span>Simulate intake</span>
              </button>
              <Link
                to="/browse"
                className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#9FC4FF] hover:text-surface transition-colors"
              >
                <span>Browse all</span>
                <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} />
              </Link>
            </div>
          </div>

          {/* Bento Grid: Left 6 cols Live Feed + Right 6 cols Featured Inspection */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left 6 cols: Live Handed In Today Queue */}
            <div className="lg:col-span-6 bg-[#0D1C52] border border-[#1E3278] rounded-[14px] p-4 sm:p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-2.5">
                <AnimatePresence initial={true}>
                  {todayItems.map((item, idx) => {
                    const isNew = item.id === newlyAddedId;
                    return (
                      <motion.div
                        key={item.id}
                        layout
                        initial={{ opacity: 0, x: 20 }}
                        animate={{
                          opacity: 1,
                          x: 0,
                          outlineColor: isNew ? "#E3A92F" : "transparent",
                        }}
                        exit={{ opacity: 0, scale: 0.96 }}
                        transition={{
                          duration: durations.step,
                          ease: easings.out,
                          delay: idx < 4 && !newlyAddedId ? 0.36 + idx * 0.07 : 0,
                          outlineColor: { duration: durations.tagHighlight, ease: easings.out },
                        }}
                        style={{
                          outline: isNew ? "2px solid #E3A92F" : "2px solid transparent",
                        }}
                        whileHover={{ x: 3 }}
                        className="p-3.5 bg-[#08143D] rounded-[10px] border border-[#1E3278] flex items-center justify-between gap-3 hover:border-[#1371FF] transition-colors"
                      >
                        <Link
                          to={`/items/${item.id}`}
                          className="flex items-center gap-3.5 min-w-0 flex-1 outline-none group"
                        >
                          <div className="w-10 h-10 rounded-[8px] bg-[#132566] border border-[#243B87] flex items-center justify-center shrink-0 text-[#7EB3FF]">
                            {getCategoryIcon(item.category)}
                          </div>

                          <div className="min-w-0 flex-1">
                            <h3 className="text-[14px] font-semibold text-surface truncate leading-tight group-hover:text-[#7EB3FF] transition-colors">
                              {item.title}
                            </h3>
                            <p className="text-[12px] text-[#98A8D4] truncate mt-0.5">
                              {item.location}
                            </p>
                          </div>
                        </Link>

                        <div className="shrink-0 text-right">
                          <span className="font-mono text-[11px] font-semibold text-surface bg-[#132566] px-2 py-0.5 rounded-[5px] border border-[#294396] block">
                            {item.refCode}
                          </span>
                          <span className="text-[11px] text-[#98A8D4] block mt-1">
                            {item.timeAgo}
                          </span>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>

              <div className="pt-3 border-t border-[#1E3278] flex items-center justify-between text-[12px] text-[#98A8D4]">
                <span>Custody status: Physical hold at {collegeConfig.contact.room}</span>
                <Link
                  to="/report"
                  className="text-surface font-medium hover:text-[#7EB3FF] transition-colors inline-flex items-center gap-1"
                >
                  <span>File a report</span>
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                </Link>
              </div>
            </div>

            {/* Right 6 cols: Featured Inspection Showcase Card */}
            <div className="lg:col-span-6">
              {loadingRecent ? (
                <div className="h-full bg-[#0D1C52] border border-[#1E3278] rounded-[14px] p-5 space-y-4">
                  <Skeleton shape="rect" className="w-full aspect-[16/9] rounded-[10px] opacity-20" />
                  <Skeleton className="h-6 w-2/3 opacity-20" />
                  <Skeleton className="h-4 w-1/2 opacity-20" />
                </div>
              ) : hasError ? (
                <div className="h-full bg-[#0D1C52] border border-[#1E3278] rounded-[14px] p-8 flex flex-col items-center justify-center text-center space-y-3">
                  <p className="text-[14px] text-[#98A8D4]">
                    Unable to load recent intake property records.
                  </p>
                  <button
                    type="button"
                    onClick={() => window.location.reload()}
                    className="text-[13px] text-[#7EB3FF] font-medium hover:underline cursor-pointer"
                  >
                    Reload page
                  </button>
                </div>
              ) : recentItems[0] ? (
                <motion.div
                  whileHover={{ y: -2 }}
                  transition={transitions.microOut}
                  className="h-full bg-[#0D1C52] border border-[#1E3278] rounded-[14px] p-5 flex flex-col justify-between space-y-5 group"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between text-[12px]">
                      <div className="flex items-center gap-1.5 text-[#98A8D4]">
                        <Clock className="w-3.5 h-3.5 text-[#7EB3FF]" strokeWidth={1.5} />
                        <span>Latest intake · {recentItems[0].timeAgo}</span>
                      </div>
                      <span className="font-mono text-[12px] font-bold bg-tag-amber text-[#101828] px-2 py-0.5 rounded-[5px]">
                        {recentItems[0].refCode}
                      </span>
                    </div>

                    <div className="relative w-full aspect-[16/9] rounded-[10px] overflow-hidden bg-[#132566] border border-[#243B87] flex items-center justify-center">
                      {recentItems[0].photo ? (
                        <img
                          src={recentItems[0].photo}
                          alt={recentItems[0].title}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="flex flex-col items-center gap-2.5 text-center p-4">
                          <div className="w-14 h-14 rounded-[10px] bg-[#08143D] border border-[#243B87] flex items-center justify-center text-[#7EB3FF]">
                            {getCategoryIcon(recentItems[0].category)}
                          </div>
                          <span className="text-[12px] font-medium text-[#98A8D4] capitalize">
                            {recentItems[0].category.replace("-", " ")}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <h3 className="text-[20px] font-semibold text-surface leading-snug">
                        {recentItems[0].title}
                      </h3>
                      <p className="text-[14px] text-[#B4C2E6] line-clamp-2 leading-relaxed">
                        {recentItems[0].description}
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#1E3278] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-[12px] text-[#98A8D4]">
                      <MapPin className="w-3.5 h-3.5 text-[#7EB3FF] shrink-0" strokeWidth={1.5} />
                      <span className="truncate">{recentItems[0].location}</span>
                    </div>
                    <Link
                      to={`/items/${recentItems[0].id}`}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-[7px] bg-campus-green text-surface text-[13px] font-medium hover:bg-[#177FFF] transition-colors shrink-0"
                    >
                      <span>Inspect & claim</span>
                      <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                    </Link>
                  </div>
                </motion.div>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 3: RECENTLY FOUND GALLERY (Framer Template Showcase Grid)
          Clean 3-column bento cards with crisp whitespace & hover elevation.
          ========================================================================= */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-20">
        <Reveal yOffset={16} className="space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-[12px] font-semibold text-campus-green block mb-1">
                Campus intake catalog
              </span>
              <h2 className="text-[28px] sm:text-[34px] font-semibold tracking-[-0.025em] text-ink">
                Recently logged items
              </h2>
            </div>
            <Link
              to="/browse"
              className="inline-flex items-center gap-1.5 text-[14px] font-medium text-ink hover:text-campus-green transition-colors shrink-0"
            >
              <span>View full repository</span>
              <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} />
            </Link>
          </div>

          {!loadingRecent && !hasError && recentItems.length > 1 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {recentItems.slice(1, 7).map((item) => (
                <motion.div
                  key={item.id}
                  whileHover={{ y: -3 }}
                  transition={transitions.microOut}
                >
                  <Link
                    to={`/items/${item.id}`}
                    className="group block bg-surface border border-line rounded-[12px] p-4 shadow-subtle hover:border-campus-green/50 hover:shadow-elevated transition-all h-full flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-3.5">
                      {/* 16:10 visual frame */}
                      <div className="relative w-full aspect-[16/10] rounded-[8px] bg-[#EEF2F6] border border-line/70 overflow-hidden flex items-center justify-center">
                        {item.photo ? (
                          <img
                            src={item.photo}
                            alt={item.title}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                          />
                        ) : (
                          <div className="flex flex-col items-center gap-1.5 text-ink-muted group-hover:text-campus-green transition-colors">
                            {getCategoryIcon(item.category)}
                            <span className="text-[11px] font-medium capitalize">
                              {item.category.replace("-", " ")}
                            </span>
                          </div>
                        )}
                        <span className="absolute top-2.5 right-2.5 font-mono text-[11px] font-semibold text-ink bg-surface px-2 py-0.5 rounded-[5px] border border-line shadow-subtle">
                          {item.refCode}
                        </span>
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <StatusChip status={item.status} />
                          <span className="text-[12px] text-ink-muted">{item.timeAgo}</span>
                        </div>
                        <h3 className="text-[16px] font-semibold text-ink truncate pt-1 group-hover:text-campus-green transition-colors">
                          {item.title}
                        </h3>
                        <p className="text-[13px] text-ink-muted truncate">
                          {item.location}
                        </p>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-line flex items-center justify-between text-[12px] text-ink-muted">
                      <span className="inline-flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5 text-campus-green" strokeWidth={1.5} />
                        <span>{collegeConfig.contact.deskLocation}</span>
                      </span>
                      <ArrowUpRight
                        className="w-4 h-4 text-ink-muted group-hover:text-campus-green group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                        strokeWidth={1.5}
                      />
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </Reveal>
      </section>

      {/* =========================================================================
          SECTION 4: HOW IT WORKS (4-Column Editorial Strip)
          ========================================================================= */}
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-20 sm:pt-24">
        <HowItWorks />
      </div>

      {/* =========================================================================
          SECTION 5: COLLECTION DESK
          ========================================================================= */}
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-20 sm:pt-24">
        <CollectionDesk />
      </div>
    </div>
  );
};
