import React, { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { HiArrowLeft, HiArrowRight, HiExternalLink } from "react-icons/hi";
import Section from "./motion/Section";
import Reveal from "./motion/Reveal";
import { products } from "../data/portfolio";
import { productIndustries } from "../data/productIndustries";
import IndustryScroller from "./portfolio/IndustryScroller";
import PhoneSimulator from "./portfolio/PhoneSimulator";
import { groupProductsByIndustry, industryIndexOf, swipeDirection } from "../lib/productNavigation";
import { useLenis } from "../lib/SmoothScroll";
import { useReducedMotion } from "../lib/useReducedMotion";

const industryGroups = groupProductsByIndustry(products, productIndustries);
// The preview arrows walk industry by industry, in the scroller's order.
const orderedProducts = industryGroups.flatMap((group) => group.products);
const NAVBAR_OFFSET = 96;
// After a pick, bring the preview up if it starts in the lower part of the screen.
const PREVIEW_SCROLL_THRESHOLD = 0.5;
const DETAILS_FADE_SECONDS = 0.25;

function usePreviewSwipe(onSwipe) {
  const gesture = useRef(null);
  const suppressClick = useRef(false);
  return {
    onPointerDownCapture: (event) => {
      suppressClick.current = false;
      gesture.current = event.isPrimary && event.button === 0 ? { id: event.pointerId, x: event.clientX, y: event.clientY } : null;
    },
    onPointerMoveCapture: (event) => {
      if (gesture.current?.id === event.pointerId && swipeDirection(gesture.current, { x: event.clientX, y: event.clientY })) suppressClick.current = true;
    },
    onPointerUpCapture: (event) => {
      const start = gesture.current;
      gesture.current = null;
      if (start?.id !== event.pointerId) return;
      const direction = swipeDirection(start, { x: event.clientX, y: event.clientY });
      if (direction) {
        suppressClick.current = true;
        onSwipe(direction);
      }
    },
    onPointerCancelCapture: () => {
      gesture.current = null;
      suppressClick.current = false;
    },
    // A swipe ends with a click on whatever is under the finger; swallow it.
    onClickCapture: (event) => {
      if (suppressClick.current && event.detail !== 0) {
        event.preventDefault();
        event.stopPropagation();
        suppressClick.current = false;
      }
    },
  };
}

function PreviewDetails({ product, group, position, onStep }) {
  const reduced = useReducedMotion();
  const stepClass = "flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/20 text-white hover:border-white/50";
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={product.slug}
          initial={reduced ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduced ? { opacity: 1 } : { opacity: 0, y: -8 }}
          transition={{ duration: DETAILS_FADE_SECONDS }}
          className="min-w-0"
          aria-live="polite"
        >
          <span className="font-mono text-[11px] tracking-[0.14em] uppercase" style={{ color: group.color }}>
            {group.name} · {position}
          </span>
          <h3 className="mt-1 font-display text-[28px] md:text-[34px] font-extrabold leading-tight text-white">{product.name}</h3>
          <p className="mt-2 max-w-2xl text-[16px] leading-relaxed text-white/65">{product.description}</p>
          {product.frontendUrl && (
            <a
              href={product.frontendUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-1.5 font-display text-[15px] font-semibold text-saffron-core hover:text-white"
            >
              Open the app <HiExternalLink aria-hidden="true" />
            </a>
          )}
        </motion.div>
      </AnimatePresence>
      <div className="flex gap-2 self-end sm:self-auto sm:pt-1">
        <button type="button" onClick={() => onStep(-1)} aria-label="Previous product" className={stepClass}><HiArrowLeft aria-hidden="true" /></button>
        <button type="button" onClick={() => onStep(1)} aria-label="Next product" className={stepClass}><HiArrowRight aria-hidden="true" /></button>
      </div>
    </div>
  );
}

/**
 * Industry scroller on top, one preview below. Picking a product in any
 * industry card plays it in the preview; the arrows and a swipe on the
 * preview step through every product in industry order.
 */
export default function Portfolio() {
  const [activeSlug, setActiveSlug] = useState(orderedProducts[0].slug);
  const previewRef = useRef(null);
  const lenis = useLenis();
  const reduced = useReducedMotion();
  const activeIndex = orderedProducts.findIndex((product) => product.slug === activeSlug);
  const activeIndustry = industryIndexOf(industryGroups, activeSlug);
  const active = orderedProducts[activeIndex];

  const step = (direction) => {
    const next = (activeIndex + direction + orderedProducts.length) % orderedProducts.length;
    setActiveSlug(orderedProducts[next].slug);
  };

  // A pick should visibly do something: if the preview starts low on the
  // screen (phones, short screens), glide down to it.
  const pickProduct = (slug) => {
    setActiveSlug(slug);
    const previewTop = previewRef.current?.getBoundingClientRect().top;
    if (previewTop === undefined || previewTop < window.innerHeight * PREVIEW_SCROLL_THRESHOLD) return;
    // An absolute position, so the preview stops just below the fixed navbar.
    const target = window.scrollY + previewTop - NAVBAR_OFFSET;
    if (lenis) lenis.scrollTo(target);
    else window.scrollTo({ top: target, behavior: reduced ? "auto" : "smooth" });
  };

  const swipeHandlers = usePreviewSwipe(step);

  return (
    <Section id="portfolio" className="pt-14 md:pt-20 pb-8">
      <Reveal className="mb-8 flex flex-col gap-5 md:flex-row md:items-center md:gap-10">
        <span className="inline-block self-start rounded-pill bg-saffron px-6 py-2 font-display text-[22px] font-bold text-white shadow-glow-saffron">
          Products
        </span>
        <h2 className="font-display text-[30px] md:text-[40px] font-extrabold leading-tight text-white" style={{ letterSpacing: "-1px" }}>
          Products by industry
        </h2>
      </Reveal>

      <IndustryScroller
        groups={industryGroups}
        activeSlug={activeSlug}
        activeIndustry={activeIndustry}
        onSelectProduct={pickProduct}
      />

      <div
        ref={previewRef}
        data-product-preview
        className="mt-10 rounded-card border border-white/10 bg-white/[0.03] p-5 sm:p-8 md:p-10"
        style={{ touchAction: "pan-y pinch-zoom" }}
        {...swipeHandlers}
      >
        <PreviewDetails
          product={active}
          group={industryGroups[activeIndustry]}
          position={`${activeIndex + 1} of ${orderedProducts.length}`}
          onStep={step}
        />
        <div className="mx-auto max-w-[960px]">
          <PhoneSimulator product={active} />
        </div>
      </div>
    </Section>
  );
}
