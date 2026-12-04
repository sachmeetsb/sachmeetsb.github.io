import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { HiArrowRight, HiExternalLink, HiPause, HiPlay } from "react-icons/hi";
import Section, { SectionHeader } from "./motion/Section";
import { Reveal } from "./motion/Reveal";
import { useReducedMotion } from "../lib/useReducedMotion";
import { labTabs } from "../data/labs";

const EASE = [0.22, 1, 0.36, 1];

// Zero-overhead static SVG micro-glyphs (no continuous JS animation loops)
function BlockGlyph({ scene, active }) {
  const stroke = active ? "#FFAA70" : "rgba(255,255,255,0.45)";
  const accent = active ? "#00BFA5" : "rgba(255,255,255,0.28)";

  if (scene === "substrate") {
    return (
      <svg viewBox="0 0 36 36" className="w-8 h-8 shrink-0" aria-hidden="true">
        <line x1="18" y1="7" x2="10" y2="19" stroke={stroke} strokeWidth="1.5" />
        <line x1="18" y1="7" x2="26" y2="19" stroke={stroke} strokeWidth="1.5" />
        <line x1="10" y1="19" x2="6" y2="29" stroke={accent} strokeWidth="1.2" />
        <line x1="10" y1="19" x2="14" y2="29" stroke={accent} strokeWidth="1.2" />
        <line x1="26" y1="19" x2="22" y2="29" stroke={accent} strokeWidth="1.2" />
        <line x1="26" y1="19" x2="30" y2="29" stroke={accent} strokeWidth="1.2" />
        <circle cx="18" cy="7" r="3.2" fill={active ? "#FF5E0E" : stroke} />
        <circle cx="10" cy="19" r="2.2" fill={stroke} />
        <circle cx="26" cy="19" r="2.2" fill={stroke} />
      </svg>
    );
  }

  if (scene === "certify") {
    return (
      <svg viewBox="0 0 36 36" className="w-8 h-8 shrink-0" aria-hidden="true">
        <path d="M4 25 C 12 24, 15 12, 32 11" fill="none" stroke={stroke} strokeWidth="1.6" />
        <rect x="10" y="13" width="16" height="10" rx="2" fill="none" stroke={accent} strokeWidth="1.5" />
      </svg>
    );
  }

  if (scene === "bilinear") {
    return (
      <svg viewBox="0 0 36 36" className="w-8 h-8 shrink-0" aria-hidden="true">
        {[0, 1, 2].map((r) =>
          [0, 1, 2].map((c) => (
            <rect
              key={`${r}-${c}`}
              x={6 + c * 9}
              y={6 + r * 9}
              width="6"
              height="6"
              rx="1.2"
              fill={(r + c) % 2 === 0 ? stroke : accent}
            />
          )),
        )}
      </svg>
    );
  }

  if (scene === "integrators") {
    return (
      <svg viewBox="0 0 36 36" className="w-8 h-8 shrink-0" aria-hidden="true">
        <ellipse cx="18" cy="18" rx="13" ry="8" fill="none" stroke={stroke} strokeWidth="1.4" transform="rotate(-20 18 18)" />
        <circle cx="29" cy="14" r="2.6" fill={accent} />
        <circle cx="15" cy="19" r="2.2" fill={active ? "#FF5E0E" : stroke} />
      </svg>
    );
  }

  if (scene === "qec") {
    return (
      <svg viewBox="0 0 36 36" className="w-8 h-8 shrink-0" aria-hidden="true">
        {[0, 1, 2].map((r) =>
          [0, 1, 2].map((c) => (
            <rect
              key={`${r}-${c}`}
              x={7 + c * 8}
              y={7 + r * 8}
              width="7"
              height="7"
              rx="1"
              fill={(r + c) % 2 === 0 ? (active ? "rgba(255,94,14,0.55)" : "rgba(255,255,255,0.12)") : (active ? "rgba(0,191,165,0.5)" : "rgba(255,255,255,0.06)")}
              stroke={stroke}
              strokeWidth="0.9"
            />
          )),
        )}
      </svg>
    );
  }

  if (scene === "quantum") {
    return (
      <svg viewBox="0 0 36 36" className="w-8 h-8 shrink-0" aria-hidden="true">
        <line x1="4" y1="12" x2="32" y2="12" stroke={stroke} strokeWidth="1.3" />
        <line x1="4" y1="24" x2="32" y2="24" stroke={stroke} strokeWidth="1.3" />
        <line x1="18" y1="12" x2="18" y2="24" stroke={accent} strokeWidth="1.6" />
        <circle cx="18" cy="12" r="2.6" fill={accent} />
        <circle cx="18" cy="24" r="2.6" fill={active ? "#FF5E0E" : stroke} />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 36 36" className="w-8 h-8 shrink-0" aria-hidden="true">
      <rect x="8" y="8" width="20" height="20" rx="4" fill="none" stroke={stroke} strokeWidth="1.5" />
      <rect x="13" y="13" width="10" height="10" rx="2" fill={active ? "#FF5E0E" : accent} />
    </svg>
  );
}

export default function Labs() {
  const reduced = useReducedMotion();
  const [activeTabId, setActiveTabId] = useState(labTabs[0].id); // EML selected first
  const [activeBlockId, setActiveBlockId] = useState(labTabs[0].blocks[0].id);
  const [paused, setPaused] = useState(false);
  const [shouldMount3d, setShouldMount3d] = useState(false);

  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const sceneRef = useRef(null);

  const activeTab = labTabs.find((t) => t.id === activeTabId) || labTabs[0];
  const activeBlock =
    activeTab.blocks.find((b) => b.id === activeBlockId) || activeTab.blocks[0];

  // Lazy-load Three.js only when Labs approaches the viewport (keeps initial page load fast)
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShouldMount3d(true);
          io.disconnect();
        }
      },
      { rootMargin: "250px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!shouldMount3d || !canvasRef.current) return;
    let cancelled = false;
    let dispose = null;
    import("../lib/emlBlocksScene").then(({ attachEmlBlocksScene }) => {
      if (cancelled || !canvasRef.current) return;
      dispose = attachEmlBlocksScene(canvasRef.current, activeBlock.scene || activeTab.defaultScene, {
        reduced,
      });
      sceneRef.current = dispose;
      dispose.setPaused?.(reduced || paused);
    });
    return () => {
      cancelled = true;
      dispose?.();
      sceneRef.current = null;
    };
  }, [shouldMount3d, reduced]);

  useEffect(() => {
    sceneRef.current?.setMode?.(activeBlock.scene || activeTab.defaultScene);
  }, [activeBlock.scene, activeTab.defaultScene]);

  useEffect(() => {
    sceneRef.current?.setPaused?.(reduced || paused);
  }, [reduced, paused]);

  const handleSelectTab = (tab) => {
    setActiveTabId(tab.id);
    setActiveBlockId(tab.blocks[0].id);
  };

  return (
    <Section id="labs" className="py-20 md:py-28">
      <SectionHeader label="Labs">
        Frontier research compiled into verifiable software, silicon, and
        quantum circuits. Every claim carries its evidence grade.
      </SectionHeader>

      {/* 4-Tab Selector Bar (EML selected first) */}
      <Reveal className="mb-8">
        <div
          role="tablist"
          aria-label="Kartar Labs research tracks"
          className="inline-flex flex-wrap items-center gap-2 rounded-2xl border border-white/10 bg-[#18122B] p-2"
        >
          {labTabs.map((tab) => {
            const isSelected = tab.id === activeTab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls={`labs-panel-${tab.id}`}
                id={`labs-tab-${tab.id}`}
                onClick={() => handleSelectTab(tab)}
                className={`relative rounded-xl px-4 py-2.5 text-sm font-display font-semibold transition-colors duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-saffron-core active:scale-[0.98] ${
                  isSelected ? "text-white" : "text-white/60 hover:text-white"
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="labs-active-tab-pill"
                    transition={{ duration: 0.4, ease: EASE }}
                    className="absolute inset-0 rounded-xl border border-saffron/40 bg-saffron/20"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </Reveal>

      {/* Main Feature Stage: Lightweight Three.js EML Blocks + Executive Panel */}
      <div
        ref={stageRef}
        role="tabpanel"
        id={`labs-panel-${activeTab.id}`}
        aria-labelledby={`labs-tab-${activeTab.id}`}
        className="rounded-3xl border border-white/10 bg-[#140E26] overflow-hidden"
      >
        <div className="grid lg:grid-cols-12 border-b border-white/10">
          {/* Interactive Three.js EML Blocks Canvas (solid HUD pills — no backdrop-blur over WebGL) */}
          <div className="relative lg:col-span-7 min-h-[300px] sm:min-h-[360px] lg:min-h-[410px] bg-[#0F0A1E] overflow-hidden border-b lg:border-b-0 lg:border-r border-white/10">
            <canvas
              ref={canvasRef}
              data-labs-eml-canvas
              aria-label={`Interactive 3D visualization of ${activeBlock.title}`}
              className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing"
            />

            <div className="pointer-events-none absolute top-4 left-4 right-4 flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#0F0A1E]/95 px-3 py-1.5 font-mono text-xs uppercase tracking-wider text-saffron-core">
                <span className="h-2 w-2 rounded-full bg-teal" />
                {activeBlock.tag}
              </span>
              <span className="hidden sm:inline-block rounded-full border border-white/10 bg-[#0F0A1E]/90 px-3 py-1.5 font-mono text-xs text-white/60">
                Drag to orbit · Click any block below
              </span>
            </div>

            <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-4">
              <div className="pointer-events-none max-w-md rounded-2xl border border-white/10 bg-[#0F0A1E]/95 px-4 py-3">
                <p className="font-mono text-xs text-teal uppercase tracking-wider mb-1">
                  {activeBlock.metric}
                </p>
                <p className="font-display font-semibold text-sm sm:text-base text-white leading-snug">
                  {activeBlock.title}
                </p>
              </div>

              {!reduced && (
                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  aria-label={paused ? "Resume 3D motion" : "Pause 3D motion"}
                  aria-pressed={paused}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0F0A1E]/95 px-3.5 py-2 text-xs font-mono text-white/80 hover:text-white hover:border-white/35 transition-colors duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-saffron-core active:scale-[0.98]"
                >
                  {paused ? <HiPlay className="w-4 h-4" /> : <HiPause className="w-4 h-4" />}
                  {paused ? "Resume" : "Pause"}
                </button>
              )}
            </div>
          </div>

          {/* Right Column: Executive Brief & Verified Links */}
          <div className="lg:col-span-5 p-6 sm:p-8 lg:p-10 flex flex-col justify-between">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab.id}
                initial={reduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? { opacity: 1 } : { opacity: 0, y: -8 }}
                transition={{ duration: 0.3, ease: EASE }}
              >
                <span className="font-mono text-xs uppercase tracking-[0.14em] text-saffron-core block mb-3">
                  {activeTab.kicker}
                </span>
                <h3 className="font-display font-semibold text-2xl sm:text-3xl text-white leading-tight mb-4 [text-wrap:balance]">
                  {activeTab.headline}
                </h3>
                <p className="text-base text-white/70 leading-relaxed [text-wrap:pretty] mb-6">
                  {activeTab.executiveSummary}
                </p>
              </motion.div>
            </AnimatePresence>

            <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-white/10">
              <a
                href={activeTab.href}
                className="inline-flex items-center gap-2 rounded-xl bg-saffron px-4 py-2.5 text-sm font-display font-semibold text-[#140E26] hover:bg-saffron-light transition-colors duration-300 active:scale-[0.98]"
              >
                Full technical brief
                <HiArrowRight aria-hidden="true" />
              </a>
              {activeTab.externalLinks.map((lnk) => (
                <a
                  key={lnk.href}
                  href={lnk.href}
                  target={lnk.href.startsWith("http") ? "_blank" : undefined}
                  rel={lnk.href.startsWith("http") ? "noopener noreferrer" : undefined}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm font-medium text-white/85 hover:text-white hover:border-white/35 transition-colors duration-300 active:scale-[0.98]"
                >
                  {lnk.label}
                  {lnk.href.startsWith("http") && <HiExternalLink className="w-3.5 h-3.5" aria-hidden="true" />}
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Row: Interactive Executive Capability Blocks */}
        <div className="p-6 sm:p-8">
          <div
            className={`grid gap-4 ${
              activeTab.blocks.length >= 6
                ? "md:grid-cols-2 lg:grid-cols-3"
                : activeTab.blocks.length === 3
                  ? "md:grid-cols-3"
                  : "md:grid-cols-2"
            }`}
          >
            {activeTab.blocks.map((block) => {
              const isActive = block.id === activeBlock.id;
              return (
                <button
                  key={block.id}
                  type="button"
                  onClick={() => setActiveBlockId(block.id)}
                  className={`group text-left rounded-2xl border p-5 transition-colors duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-saffron-core active:scale-[0.99] ${
                    isActive
                      ? "border-saffron/60 bg-[#1D1536]"
                      : "border-white/10 bg-[#17112B] hover:border-white/25 hover:bg-[#1A1331]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <span className="font-mono text-xs uppercase tracking-wider text-teal">
                      {block.tag}
                    </span>
                    <BlockGlyph scene={block.scene} active={isActive} />
                  </div>
                  <h4 className="font-display font-semibold text-base text-white leading-snug mb-2">
                    {block.title}
                  </h4>
                  <p className="text-sm text-white/65 leading-relaxed mb-4 [text-wrap:pretty]">
                    {block.sentence}
                  </p>
                  <span className="inline-block font-mono text-xs text-saffron-core">
                    {block.metric}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5 text-sm text-white/55">
            <span>
              All EML artifacts carry explicit epistemic grades and reproduce locally in 20 seconds.
            </span>
            <a
              href="/labs/"
              className="inline-flex items-center gap-1.5 font-display font-semibold text-saffron-core hover:text-saffron-light transition-colors duration-300"
            >
              Browse all static Labs briefs
              <HiArrowRight aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </Section>
  );
}
