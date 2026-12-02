import React from "react";
import { motion } from "framer-motion";
import MagneticButton from "./motion/MagneticButton";
import { useReducedMotion } from "../lib/useReducedMotion";
import { EASE_OUT } from "../lib/motion";
import HeroMengerSponge from './HeroMengerSponge';

export default function Hero() {
  const reduced = useReducedMotion();
  return (
    <section
      id="hero"
      className="relative min-h-screen flex items-center overflow-hidden select-none"
      style={{
        background: "#2D1B69",
        backgroundImage: [
          "radial-gradient(ellipse 55% 70% at 85% 50%, rgba(74,47,154,0.7) 0%, transparent 70%)",
          "radial-gradient(ellipse 40% 50% at 15% 85%, rgba(255,94,14,0.18) 0%, transparent 60%)",
          "radial-gradient(ellipse 30% 40% at 55% 5%, rgba(0,191,165,0.12) 0%, transparent 60%)",
        ].join(", "),
      }}
    >
      <HeroMengerSponge />

      <div className="relative z-10 w-full max-w-container mx-auto px-8 lg:px-16 pt-28 pb-16">
        {/* Main headline */}
        <motion.div
          className="mb-6"
          initial={reduced ? false : { opacity: 0, y: 24 }}
          animate={reduced ? {} : { opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EASE_OUT, delay: 0.1 }}
        >
          <h1 className="font-display font-extrabold text-white text-[48px] md:text-[64px] leading-tight tracking-[-2px] max-w-[780px] lg:max-w-[min(780px,50vw)]">
            Leapfrog to the Frontier with <span className="autonomous-gradient">Kartar AI Labs</span>
          </h1>
        </motion.div>

        {/* Subtitle */}
        <motion.p
          className="text-[18px] text-white/75 max-w-[480px] mb-6 leading-relaxed"
          initial={reduced ? false : { opacity: 0, y: 16 }}
          animate={reduced ? {} : { opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EASE_OUT, delay: 1.0 }}
        >
          Kartar Agentic Platform — private workplace agents for companies and individuals.
        </motion.p>

        {/* CTAs */}
        <motion.div
          className="flex flex-wrap gap-4 mb-5"
          initial={reduced ? false : { opacity: 0, y: 16 }}
          animate={reduced ? {} : { opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EASE_OUT, delay: 1.15 }}
        >
          <MagneticButton
            as="a"
            href="#contact"
            className="inline-block px-8 py-4 bg-saffron hover:bg-saffron-light text-white font-display font-semibold text-[17px] rounded-pill transition-all hover:shadow-glow-saffron"
          >
            Book a Call
          </MagneticButton>
          <MagneticButton as="a" href="#portfolio" className="inline-flex px-8 py-4 border-2 border-white/25 hover:border-white/50 text-white font-display font-semibold text-[17px] rounded-pill">Explore Products</MagneticButton>
        </motion.div>

        <p className="font-display font-bold text-[20px] sm:text-[26px] text-white/90 mb-10 max-w-[520px] leading-relaxed">
          Ideate <span aria-hidden="true">→</span> Engineering <span aria-hidden="true">→</span> <span className="autonomous-gradient">Product</span>
        </p>
        {/* Trust bar */}
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-3 gap-x-8 gap-y-5 max-w-[640px] lg:max-w-[min(640px,calc(50vw-64px))]"
          initial={reduced ? false : { opacity: 0 }}
          animate={reduced ? {} : { opacity: 1 }}
          transition={{ duration: 0.8, ease: EASE_OUT, delay: 1.35 }}
        >
          {[
            { label: "Timeline", value: "Pilot to production in weeks" },
            { label: "What we deliver", value: "Outcome agents for all business sizes" },
            { label: "What we build", value: "Research + Services + Products" },
            // { label: "Approach", value: "Indian-first, not localised" },
          ].map((item) => (
            <div key={item.label}>
              <span className="block font-display font-semibold text-[16px] text-white/[0.88] mb-1">
                {item.value}
              </span>
              <span className="font-mono text-[12px] tracking-[0.08em] uppercase text-white/[0.38]">
                {item.label}
              </span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
