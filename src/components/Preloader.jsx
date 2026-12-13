import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useAnimationControls } from "framer-motion";
import { useReducedMotion } from "../lib/useReducedMotion";
import { useLenis } from "../lib/lenisContext";
import { EASE_IN_OUT } from "../lib/motion";
import { introPlaysOnThisLoad, rememberIntroSeen } from "../lib/introPlayback";

/**
 * Branded intro loader: a counter races 0 → 100, then the wordmark flies up to
 * the navbar logo's resting place while the backdrop fades, handing off
 * seamlessly to the real logo. Skipped under reduced-motion and when the
 * visitor has already seen it (see introPlayback).
 * Uses pure CSS glow + direct DOM refs (no Three.js/WebGL or per-frame React state).
 */
export default function Preloader() {
  const reduced = useReducedMotion();
  const skipped = reduced || !introPlaysOnThisLoad();
  const lenis = useLenis();
  const [done, setDone] = useState(skipped);
  const [morphing, setMorphing] = useState(false);

  const logoRef = useRef(null);
  const countRef = useRef(null);
  const barRef = useRef(null);
  const logoControls = useAnimationControls();

  // Entrance reveal for the wordmark.
  useEffect(() => {
    if (skipped) return;
    logoControls.start({ opacity: 1, y: 0, transition: { duration: 0.3 } });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [skipped]);

  useEffect(() => {
    if (skipped) {
      setDone(true);
      return;
    }
    rememberIntroSeen(window.sessionStorage);
    // Lock scroll while loading.
    const previousOverflow = document.body.style.overflow;
    lenis?.stop();
    document.body.style.overflow = "hidden";

    const duration = 550;
    const start = performance.now();
    let raf;
    let morphTimer;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const pct = Math.round(eased * 100);
      if (countRef.current) countRef.current.textContent = String(pct).padStart(3, "0");
      if (barRef.current) barRef.current.style.transform = `scaleX(${eased})`;
      if (t < 1) raf = requestAnimationFrame(tick);
      else morphTimer = setTimeout(() => runMorph(), 80);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(morphTimer);
      document.body.style.overflow = previousOverflow;
      lenis?.start();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [skipped, lenis]);

  // Fly the intro wordmark onto the navbar logo, then hand off to the real one.
  const runMorph = () => {
    const source = logoRef.current;
    const target = document.getElementById("nav-logo-target");
    if (!source || !target) {
      window.dispatchEvent(new Event("preloader:done"));
      setDone(true);
      return;
    }
    const from = source.getBoundingClientRect();
    const to = target.getBoundingClientRect();
    setMorphing(true);
    logoControls
      .start({
        x: to.left - from.left,
        y: to.top - from.top,
        scale: to.width / from.width,
        transition: { duration: 0.45, ease: EASE_IN_OUT },
      })
      .then(() => {
        // Flying logo has landed exactly on the navbar slot ; reveal the
        // real logo there before we fade out, for a seamless handoff.
        window.dispatchEvent(new Event("preloader:done"));
        setDone(true);
      });
  };

  useEffect(() => {
    if (done) {
      lenis?.start();
      document.body.style.overflow = "";
    }
  }, [done, lenis]);

  if (skipped) return null;

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          className="fixed inset-0 z-[100] overflow-hidden pointer-events-none"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          {/* Backdrop: lightweight CSS saffron radial glow; fades on handoff */}
          <motion.div
            className="absolute inset-0 bg-void"
            style={{
              backgroundImage:
                "radial-gradient(circle at 50% 48%, rgba(255,94,14,0.28) 0%, rgba(74,47,154,0.2) 38%, rgba(15,10,30,0) 70%)",
            }}
            animate={{ opacity: morphing ? 0 : 1 }}
            transition={{ duration: 0.4, ease: EASE_IN_OUT }}
          />

          {/* Centered intro stack */}
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-6">
            {/* The flying wordmark ; lands exactly on the navbar logo */}
            <motion.div
              ref={logoRef}
              className="font-display font-extrabold text-white text-[40px] tracking-tight will-change-transform"
              style={{ transformOrigin: "top left" }}
              initial={{ opacity: 1, y: 0 }}
              animate={logoControls}
            >
              kartar<span className="autonomous-gradient">AI</span>
            </motion.div>

            {/* Counter + progress ; fade away as the wordmark flies off */}
            <motion.div
              className="flex flex-col items-center gap-6"
              animate={{ opacity: morphing ? 0 : 1 }}
              transition={{ duration: 0.2, ease: EASE_IN_OUT }}
            >
              <div
                ref={countRef}
                className="font-mono text-[13px] tracking-[0.3em] uppercase text-white/40 tabular-nums"
              >
                000
              </div>
              <div className="w-40 h-[2px] bg-white/10 overflow-hidden rounded-full">
                <div
                  ref={barRef}
                  className="h-full w-full bg-saffron origin-left"
                  style={{ transform: "scaleX(0)" }}
                />
              </div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
