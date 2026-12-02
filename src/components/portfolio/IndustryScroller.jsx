import React, { useCallback, useEffect, useRef, useState } from "react";
import { HiArrowLeft, HiArrowRight } from "react-icons/hi";
import { useReducedMotion } from "../../lib/useReducedMotion";

// Track scroll positions within this many pixels of an end count as "at the end".
const EDGE_TOLERANCE = 2;
const CARD_GAP = 20; // matches `gap-5` on the track
const EDGE_FADE = "24px";

function fadeMask({ atStart, atEnd }) {
  if (atStart && atEnd) return undefined;
  const left = atStart ? "black" : "transparent";
  const right = atEnd ? "black" : "transparent";
  return `linear-gradient(to right, ${left}, black ${EDGE_FADE}, black calc(100% - ${EDGE_FADE}), ${right})`;
}

function IndustryCard({ group, activeSlug, onSelectProduct, cardRef }) {
  const containsActive = group.products.some((product) => product.slug === activeSlug);
  return (
    <article
      ref={cardRef}
      aria-label={`${group.name} products`}
      className="snap-start shrink-0 w-[84%] sm:w-[330px] lg:w-[calc((100%-60px)/4)] rounded-3xl border-t-4 p-5 sm:p-6 transition-[box-shadow,transform] duration-300"
      style={{
        background: group.background,
        borderColor: group.color,
        boxShadow: containsActive ? `0 0 0 1.5px ${group.color}66, 0 12px 28px -18px ${group.color}` : "none",
      }}
    >
      <header className="mb-4 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h3 className="font-display font-extrabold text-[26px] leading-none" style={{ color: group.color }}>
          {group.name}
        </h3>
        <span className="whitespace-nowrap font-mono text-[11px] tracking-[0.12em] uppercase text-white/40">
          {group.products.length} products
        </span>
      </header>
      <ul className="flex flex-col gap-1.5">
        {group.products.map((product) => {
          const active = product.slug === activeSlug;
          return (
            <li key={product.slug}>
              <button
                type="button"
                onClick={() => onSelectProduct(product.slug)}
                aria-pressed={active}
                aria-label={`Preview ${product.name}`}
                className={`relative w-full rounded-2xl px-4 py-3 text-left transition-colors duration-200 ${
                  active ? "bg-white/[0.09]" : "hover:bg-white/[0.05]"
                }`}
              >
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-3 bottom-3 w-[3px] rounded-full transition-opacity duration-200"
                  style={{ background: group.color, opacity: active ? 1 : 0 }}
                />
                <span className={`block font-display text-[19px] font-bold leading-tight transition-colors ${active ? "text-white" : "text-white/75"}`}>
                  {product.name}
                </span>
                <span className="mt-0.5 block text-[13.5px] leading-snug transition-colors" style={{ color: active ? group.color : "rgba(255,255,255,0.45)" }}>
                  {product.tagline}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </article>
  );
}

/**
 * A horizontal row of industry cards. Each card lists its products; choosing
 * one previews it below. All four industries fit on a desktop row; on smaller
 * screens the row scrolls and snaps, with arrows and fading edges.
 */
export default function IndustryScroller({ groups, activeSlug, activeIndustry, onSelectProduct }) {
  const reduced = useReducedMotion();
  const trackRef = useRef(null);
  const cardRefs = useRef([]);
  const [edges, setEdges] = useState({ atStart: true, atEnd: true });

  const measureEdges = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    setEdges({
      atStart: track.scrollLeft <= EDGE_TOLERANCE,
      atEnd: track.scrollLeft + track.clientWidth >= track.scrollWidth - EDGE_TOLERANCE,
    });
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;
    const observer = new ResizeObserver(measureEdges);
    observer.observe(track);
    return () => observer.disconnect();
  }, [measureEdges]);

  // Keep the active product's card in view when the preview arrows move to
  // another industry, without scrolling the page itself.
  useEffect(() => {
    const track = trackRef.current;
    const card = cardRefs.current[activeIndustry];
    if (!track || !card) return;
    const cardStart = card.offsetLeft;
    const cardEnd = cardStart + card.offsetWidth;
    const viewStart = track.scrollLeft;
    const viewEnd = viewStart + track.clientWidth;
    if (cardStart >= viewStart && cardEnd <= viewEnd) return;
    track.scrollTo({ left: cardStart, behavior: reduced ? "auto" : "smooth" });
  }, [activeIndustry, reduced]);

  const scrollByCard = (direction) => {
    const track = trackRef.current;
    const card = cardRefs.current[0];
    if (!track || !card) return;
    track.scrollBy({ left: direction * (card.offsetWidth + CARD_GAP), behavior: reduced ? "auto" : "smooth" });
  };

  const scrollable = !(edges.atStart && edges.atEnd);
  const arrowClass =
    "flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-white transition-opacity hover:border-white/50 disabled:opacity-30";

  return (
    <div>
      {scrollable && (
        <div className="mb-4 flex justify-end gap-2">
          <button type="button" aria-label="Previous industries" aria-controls="industry-track" disabled={edges.atStart} onClick={() => scrollByCard(-1)} className={arrowClass}>
            <HiArrowLeft aria-hidden="true" />
          </button>
          <button type="button" aria-label="More industries" aria-controls="industry-track" disabled={edges.atEnd} onClick={() => scrollByCard(1)} className={arrowClass}>
            <HiArrowRight aria-hidden="true" />
          </button>
        </div>
      )}
      <div
        ref={trackRef}
        id="industry-track"
        role="region"
        aria-label="Products by industry"
        onScroll={measureEdges}
        className="relative flex gap-5 overflow-x-auto snap-x snap-mandatory scroll-px-1 scroll-smooth pb-8 -mb-4 pt-1 px-1 -mx-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        style={{ WebkitMaskImage: fadeMask(edges), maskImage: fadeMask(edges) }}
      >
        {groups.map((group, index) => (
          <IndustryCard
            key={group.name}
            group={group}
            activeSlug={activeSlug}
            onSelectProduct={onSelectProduct}
            cardRef={(element) => { cardRefs.current[index] = element; }}
          />
        ))}
      </div>
    </div>
  );
}
