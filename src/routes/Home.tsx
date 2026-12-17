import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import {
  Search,
  ArrowRight,
  ArrowUpRight,
  Plus,
  MapPin,
} from "lucide-react";
import { collegeConfig } from "@/config/college";
import { api } from "@/data/api";
import { type Item } from "@/data/items";
import { subscribeToNewItems } from "@/data/realtime";
import { getCategoryIcon } from "@/components/ui/ItemCard";
import { StatusChip } from "@/motion/StatusChip";
import { Select } from "@/components/ui/Select";
import { HowItWorks } from "@/components/home/HowItWorks";
import { CollectionDesk } from "@/components/home/CollectionDesk";
import { Skeleton } from "@/motion/Skeleton";
import { Reveal } from "@/motion/Reveal";
import { InteractiveGridBg } from "@/motion/InteractiveGridBg";
import { easings, durations, delays, transitions, springs } from "@/motion/tokens";

const quickPicks = [
  { label: "Hostel keys", query: "Keys" },
  { label: "Student IDs", query: "ID card" },
  { label: "Phones & earbuds", query: "Phone" },
  { label: "Backpacks", query: "Backpack" },
  { label: "Calculators", query: "Calculator" },
  { label: "Water bottles", query: "Water bottle" },
];

export const Home: React.FC = () => {
  const navigate = useNavigate();
  const heroRef = useRef<HTMLElement>(null);
  const todayRef = useRef<HTMLElement>(null);

  // Search state
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  // Live "Handed in today" interactive showcase state
  const [todayItems, setTodayItems] = useState<Item[]>([]);
  const [selectedTodayIndex, setSelectedTodayIndex] = useState(0);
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

  // Realtime: subscribe to items inserts. New item enters at 01 with 1.2s amber outline
  useEffect(() => {
    const unsubscribe = subscribeToNewItems((newItem: Item) => {
      if (newItem.type === "found") {
        setNewlyAddedId(newItem.id);
        setTodayItems((prev) => [newItem, ...prev.filter((i) => i.id !== newItem.id).slice(0, 3)]);
        setSelectedTodayIndex(0);
        setTimeout(() => {
          setNewlyAddedId(null);
        }, 1200);
      }
    });

    return () => {
      unsubscribe();
    };
  }, []);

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

  const handleSimulateNewIntake = () => {
    const randomNum = Math.floor(Math.random() * 800) + 2100;
    const newItem: Item = {
      id: String(randomNum),
      refCode: `LF-${randomNum}`,
      type: "found",
      title: "Stainless travel tumbler (matte black)",
      category: "bottles-mugs",
      location: collegeConfig.buildings[0]?.name || "P3 Building — Academic & Smart Classrooms",
      buildingCode: collegeConfig.buildings[0]?.code || "TWC",
      occurredAt: new Date().toISOString(),
      status: "open",
      photo: null,
      description: `Just handed in to ${collegeConfig.contact.room}.`,
      timeAgo: "Just now",
    };

    setNewlyAddedId(newItem.id);
    setTodayItems((prev) => [newItem, ...prev.slice(0, 3)]);
    setSelectedTodayIndex(0);

    setTimeout(() => {
      setNewlyAddedId(null);
    }, 1200);
  };

  const activeTodayItem = todayItems[selectedTodayIndex] || todayItems[0] || null;

  return (
    <div className="bg-surface">
      {/* SVG 3D specular bevel + depth shadow filter for Liquid Glass headline */}
      <svg aria-hidden="true" className="fixed w-0 h-0 pointer-events-none overflow-hidden">
        <defs>
          <filter
            id="liquid-glass-text"
            filterUnits="objectBoundingBox"
            x="-5%"
            y="-15%"
            width="110%"
            height="145%"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur in="SourceAlpha" stdDeviation="1.35" result="bevelBlur" />
            <feSpecularLighting
              in="bevelBlur"
              surfaceScale="4.5"
              specularConstant="0.85"
              specularExponent="24"
              lightingColor="#ffffff"
              result="specRaw"
            >
              <feDistantLight azimuth="225" elevation="52" />
            </feSpecularLighting>
            <feComposite in="specRaw" in2="SourceAlpha" operator="in" result="specClipped" />
            <feComposite
              in="SourceGraphic"
              in2="specClipped"
              operator="arithmetic"
              k1="0"
              k2="1"
              k3="0.9"
              k4="0"
              result="glassLit"
            />
            <feDropShadow
              in="glassLit"
              dx="0"
              dy="8"
              stdDeviation="6"
              floodColor="#111111"
              floodOpacity="0.22"
            />
          </filter>
        </defs>
      </svg>

      {/* =========================================================================
          (01) MONUMENTAL GALLERY HERO (Ateliers-inspired, Cursor-Reactive Grid)
          ========================================================================= */}
      <section
        ref={heroRef}
        className="relative overflow-hidden bg-surface border-b border-line pt-24 pb-16 sm:pt-28 sm:pb-24"
      >
        {/* Very light campus building photo fading top to bottom */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 select-none overflow-hidden"
          style={{
            WebkitMaskImage:
              "linear-gradient(to bottom, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.5) 55%, rgba(0,0,0,0) 100%)",
            maskImage:
              "linear-gradient(to bottom, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.5) 55%, rgba(0,0,0,0) 100%)",
          }}
        >
          <img
            src="/bst-campus.jpg"
            alt=""
            className="h-full w-full object-cover object-center opacity-[0.32]"
          />
        </div>

        <InteractiveGridBg containerRef={heroRef} />

        <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10">
          {/* Editorial top flanking captions */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-10 sm:pb-14 text-[11px] font-mono uppercase tracking-[0.08em] text-ink-muted">
            <span className="inline-flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-campus-green" />
              (01) — {collegeConfig.institution.name}
            </span>
            <span>{collegeConfig.institution.campus}</span>
          </div>

          {/* Monumental Condensed Display Headline */}
          <div className="text-center max-w-[1040px] mx-auto space-y-6">
            <div className="space-y-0.5">
              <div className="overflow-hidden py-3 -my-3">
                <motion.h1
                  initial={{ y: "100%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: durations.page, ease: easings.out, delay: 0 }}
                  className="font-display text-[clamp(3.75rem,10vw,8rem)] leading-[0.88] tracking-[-0.02em] uppercase liquid-glass-headline"
                >
                  Campus Lost & Found
                </motion.h1>
              </div>
              <div className="overflow-hidden">
                <motion.p
                  initial={{ y: "100%" }}
                  animate={{ y: 0 }}
                  transition={{
                    duration: durations.page,
                    ease: easings.out,
                    delay: delays.headlineStagger,
                  }}
                  className="text-[16px] sm:text-[19px] text-ink-muted max-w-[48ch] mx-auto pt-3 leading-relaxed"
                >
                  Check within seconds if your lost item has been handed in at P3 Building Student Services.
                </motion.p>
              </div>
            </div>

            {/* Sleek Architectural Search Bar */}
            <motion.form
              onSubmit={handleSearchSubmit}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: durations.step, ease: easings.out, delay: 0.2 }}
              className="max-w-[740px] mx-auto pt-2 space-y-4"
            >
              <div className="h-14 sm:h-[58px] bg-surface rounded-[4px] border border-ink/15 shadow-[0_12px_32px_-8px_rgba(17,17,17,0.14)] flex items-center transition-colors focus-within:border-ink">
                <div className="pl-4 pr-2 text-ink-muted shrink-0 pointer-events-none">
                  <Search className="w-4 h-4" strokeWidth={1.5} />
                </div>

                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search item, brand, location, or LF-2041..."
                  aria-label="Search lost and found items"
                  className="flex-1 h-full px-2 text-[14px] sm:text-[15px] text-ink placeholder:text-ink-muted/65 bg-transparent outline-none focus-visible:outline-none min-w-0"
                />

                <div className="w-[1px] h-6 bg-line shrink-0 hidden sm:block" />

                <div className="shrink-0 hidden sm:block px-1">
                  <Select
                    variant="inline"
                    align="end"
                    ariaLabel="Filter by category"
                    value={selectedCategory}
                    onValueChange={setSelectedCategory}
                    triggerClassName="min-w-[140px] max-w-[190px]"
                    options={[
                      { value: "all", label: "All categories" },
                      ...collegeConfig.categories.map((c) => ({
                        value: c.id,
                        label: c.label,
                      })),
                    ]}
                  />
                </div>

                <div className="pr-1.5 shrink-0">
                  <button
                    type="submit"
                    className="h-10 sm:h-11 px-4 sm:px-5 bg-ink text-surface rounded-[4px] text-[13px] font-medium hover:bg-campus-green transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-campus-green cursor-pointer shrink-0 inline-flex items-center gap-1.5"
                  >
                    <span>Search</span>
                    <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </button>
                </div>
              </div>

              {/* Minimal Quick-Pick Links */}
              <motion.div
                initial="initial"
                animate="animate"
                variants={{
                  animate: {
                    transition: { staggerChildren: 0.04, delayChildren: 0.28 },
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
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.98 }}
                    transition={transitions.microOut}
                    onClick={() => handleQuickPick(chip.query)}
                    className="px-3 py-1 text-[12px] font-medium bg-paper text-ink border border-line rounded-[4px] hover:border-ink hover:bg-surface transition-colors cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-campus-green"
                  >
                    {chip.label}
                  </motion.button>
                ))}
              </motion.div>
            </motion.form>
          </div>
        </div>
      </section>

      {/* =========================================================================
          (02) HANDED IN TODAY — ATELIERS INTERACTIVE SHOWCASE (Warm Stone #F5F3EE)
          Left: Large Gallery Stage | Right: 01-04 Selector Tabs + Specs + CTA
          ========================================================================= */}
      <section
        ref={todayRef}
        className="relative overflow-hidden bg-paper border-b border-line py-16 sm:py-24"
      >
        <InteractiveGridBg containerRef={todayRef} />
        <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 space-y-10">
          {/* Editorial Index Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-line">
            <div className="space-y-1">
              <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted block">
                (02) — Live Intake Feed
              </span>
              <h2 className="font-display text-[36px] sm:text-[48px] leading-[0.95] text-ink uppercase">
                Handed in today
              </h2>
            </div>

            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={handleSimulateNewIntake}
                title="Simulate new intake arrival"
                className="inline-flex items-center gap-1.5 text-[12px] font-mono uppercase tracking-wider text-ink bg-surface px-3 py-1.5 rounded-[4px] border border-line hover:border-ink transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-campus-green" strokeWidth={1.5} />
                <span>Simulate intake</span>
              </button>
              <Link
                to="/browse"
                className="inline-flex items-center gap-1 text-[12px] font-mono uppercase tracking-wider text-ink hover:text-campus-green transition-colors"
              >
                <span>View all</span>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
              </Link>
            </div>
          </div>

          {activeTodayItem ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              {/* Left 6 Cols: Large Gallery Stage */}
              <div className="lg:col-span-6">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTodayItem.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      outlineColor: activeTodayItem.id === newlyAddedId ? "#E3A92F" : "transparent",
                    }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: durations.ui, ease: easings.out }}
                    style={{
                      outline:
                        activeTodayItem.id === newlyAddedId
                          ? "2px solid #E3A92F"
                          : "2px solid transparent",
                    }}
                    className="relative aspect-[4/3] bg-surface border border-line rounded-[6px] overflow-hidden flex items-center justify-center p-8 shadow-subtle"
                  >
                    {activeTodayItem.photo ? (
                      <img
                        src={activeTodayItem.photo}
                        alt={activeTodayItem.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-3 text-center">
                        <div className="w-16 h-16 rounded-[6px] bg-paper border border-line flex items-center justify-center text-ink">
                          {getCategoryIcon(activeTodayItem.category)}
                        </div>
                        <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                          {activeTodayItem.category.replace("-", " ")}
                        </span>
                      </div>
                    )}

                    {/* Top corner stamps */}
                    <span className="absolute top-4 left-4 font-mono text-[11px] font-semibold bg-paper px-2.5 py-1 rounded-[4px] border border-line text-ink">
                      {activeTodayItem.refCode}
                    </span>
                    <div className="absolute top-4 right-4">
                      <StatusChip status={activeTodayItem.status} />
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Right 6 Cols: 01/04 Selector + Specs + CTA (Ateliers Showcase Pattern) */}
              <div className="lg:col-span-6 flex flex-col justify-between space-y-8">
                {/* Counter + Numbered Selector Strip */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                      Select handed-in item
                    </span>
                    <span className="font-mono text-[22px] font-semibold text-ink">
                      0{selectedTodayIndex + 1}
                      <span className="text-[13px] text-ink-muted font-normal">
                        {" "}/ 0{todayItems.length}
                      </span>
                    </span>
                  </div>

                  {/* 4 Clickable Item Thumbnails */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <AnimatePresence initial={false}>
                      {todayItems.map((item, idx) => {
                        const isSelected = idx === selectedTodayIndex;
                        const isNew = item.id === newlyAddedId;
                        return (
                          <motion.button
                            key={item.id}
                            layout
                            type="button"
                            onClick={() => setSelectedTodayIndex(idx)}
                            style={{
                              outline: isNew ? "2px solid #E3A92F" : "2px solid transparent",
                            }}
                            className={`relative text-left p-3 rounded-[4px] border transition-colors cursor-pointer bg-surface ${
                              isSelected ? "border-ink" : "border-line hover:border-ink/40"
                            }`}
                          >
                            <div className="flex items-center justify-between mb-2">
                              <span className="font-mono text-[11px] text-ink-muted">
                                0{idx + 1}
                              </span>
                              <span className="text-ink-muted scale-75 origin-right">
                                {getCategoryIcon(item.category)}
                              </span>
                            </div>
                            <div className="text-[12px] font-medium text-ink truncate">
                              {item.title}
                            </div>
                            {isSelected && (
                              <motion.div
                                layoutId="today-active-bar"
                                transition={springs.snappy}
                                className="absolute bottom-0 left-0 right-0 h-[2px] bg-campus-green"
                              />
                            )}
                          </motion.button>
                        );
                      })}
                    </AnimatePresence>
                  </div>
                </div>

                {/* Selected Item Details */}
                <div className="space-y-4 pt-2 border-t border-line">
                  <div className="space-y-1">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-campus-green">
                      {activeTodayItem.buildingCode} · {activeTodayItem.timeAgo}
                    </span>
                    <h3 className="font-display text-[36px] sm:text-[44px] leading-[0.95] text-ink uppercase">
                      {activeTodayItem.title}
                    </h3>
                    <p className="text-[14px] text-ink-muted leading-relaxed pt-1">
                      {activeTodayItem.description}
                    </p>
                  </div>

                  {/* 2-Column Spec Table */}
                  <div className="grid grid-cols-2 gap-4 py-3 border-y border-line text-[13px]">
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-ink-muted block">
                        Location Found
                      </span>
                      <span className="font-medium text-ink mt-0.5 block truncate">
                        {activeTodayItem.location}
                      </span>
                    </div>
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-ink-muted block">
                        Custody Desk
                      </span>
                      <span className="font-medium text-ink mt-0.5 block truncate">
                        {collegeConfig.contact.deskLocation}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <Link
                      to={`/items/${activeTodayItem.id}`}
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-[4px] bg-ink text-surface text-[13px] font-medium hover:bg-campus-green transition-colors"
                    >
                      <span>Inspect & claim item</span>
                      <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                    </Link>
                    <Link
                      to="/report"
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-[4px] bg-surface text-ink border border-line text-[13px] font-medium hover:border-ink transition-colors"
                    >
                      <span>Report lost item</span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-6">
                <Skeleton shape="rect" className="w-full aspect-[4/3] rounded-[6px]" />
              </div>
              <div className="lg:col-span-6 space-y-4">
                <Skeleton className="h-8 w-1/3" />
                <Skeleton className="h-12 w-3/4" />
                <Skeleton className="h-24 w-full" />
              </div>
            </div>
          )}
        </div>
      </section>

      {/* =========================================================================
          (03) RECENTLY LOGGED GALLERY GRID (White #FFFFFF Canvas)
          ========================================================================= */}
      <section className="bg-surface border-b border-line py-16 sm:py-24">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10">
          <Reveal yOffset={16} className="space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-line">
              <div className="space-y-1">
                <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted block">
                  (03) — Campus Repository
                </span>
                <h2 className="font-display text-[36px] sm:text-[48px] leading-[0.95] text-ink uppercase">
                  Recently logged
                </h2>
              </div>
              <Link
                to="/browse"
                className="inline-flex items-center gap-1.5 font-mono text-[12px] uppercase tracking-wider text-ink hover:text-campus-green transition-colors shrink-0"
              >
                <span>View all items</span>
                <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} />
              </Link>
            </div>

            {loadingRecent ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="space-y-3">
                    <Skeleton shape="rect" className="w-full aspect-[4/3] rounded-[6px]" />
                    <Skeleton className="h-5 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                ))}
              </div>
            ) : hasError ? (
              <div className="border border-line rounded-[6px] p-10 text-center space-y-3 bg-paper">
                <p className="text-[14px] text-ink-muted">
                  Unable to load recent intake property records.
                </p>
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="text-[13px] text-campus-green font-medium hover:underline cursor-pointer"
                >
                  Reload page
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {recentItems.slice(0, 6).map((item) => (
                  <motion.div
                    key={item.id}
                    whileHover={{ y: -3 }}
                    transition={transitions.microOut}
                  >
                    <Link
                      to={`/items/${item.id}`}
                      className="group block space-y-3.5"
                    >
                      {/* Stone Gallery Frame */}
                      <div className="relative aspect-[4/3] rounded-[6px] bg-paper border border-line overflow-hidden flex items-center justify-center transition-colors group-hover:border-ink/40">
                        {item.photo ? (
                          <img
                            src={item.photo}
                            alt={item.title}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                          />
                        ) : (
                          <div className="flex flex-col items-center gap-2 text-ink-muted group-hover:text-ink transition-colors">
                            {getCategoryIcon(item.category)}
                            <span className="font-mono text-[10px] uppercase tracking-wider">
                              {item.category.replace("-", " ")}
                            </span>
                          </div>
                        )}
                        <span className="absolute top-3 left-3 font-mono text-[11px] font-semibold text-ink bg-surface px-2 py-0.5 rounded-[4px] border border-line">
                          {item.refCode}
                        </span>
                        <div className="absolute top-3 right-3">
                          <StatusChip status={item.status} />
                        </div>
                      </div>

                      {/* Clean Gallery Caption Row */}
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <h3 className="text-[16px] font-semibold text-ink truncate group-hover:text-campus-green transition-colors">
                            {item.title}
                          </h3>
                          <p className="text-[13px] text-ink-muted truncate mt-0.5 flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
                            <span className="truncate">{item.location}</span>
                          </p>
                        </div>
                        <span className="font-mono text-[11px] text-ink-muted shrink-0 pt-1">
                          {item.timeAgo}
                        </span>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            )}
          </Reveal>
        </div>
      </section>

      {/* =========================================================================
          (04) RECOVERY PROTOCOL (Warm Stone #F5F3EE)
          ========================================================================= */}
      <div className="bg-paper border-b border-line py-16 sm:py-24">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10">
          <HowItWorks />
        </div>
      </div>

      {/* =========================================================================
          (05) COLLECTION DESK (White #FFFFFF)
          ========================================================================= */}
      <div className="bg-surface py-16 sm:py-24">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10">
          <CollectionDesk />
        </div>
      </div>
    </div>
  );
};
