import React, { useState, useEffect } from "react";
import { HiMenuAlt3, HiX } from "react-icons/hi";
import { useLenis } from "../lib/SmoothScroll";
import { useReducedMotion } from "../lib/useReducedMotion";
import { introPlaysOnThisLoad } from "../lib/introPlayback";
import NainaButton from "./NainaButton";

const navLinks = [
  { to: "portfolio", label: "Products" },
  { to: "labs", label: "Labs" },
  { to: "process", label: "Consulting" },
  { to: "services", label: "Verticals" },
  { to: "team", label: "About" },
  { to: "contact", label: "Contact" },
];

export default function Navbar({ naina }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [active, setActive] = useState("");
  const [heroVisible, setHeroVisible] = useState(true);
  const lenis = useLenis();
  const reduced = useReducedMotion();

  // The Preloader flies its own wordmark onto this spot, so keep our copy
  // hidden until the handoff fires ; otherwise both are visible at once
  // once the loader backdrop fades. When the loader is skipped, show it at once.
  const introSkipped = reduced || !introPlaysOnThisLoad();
  const [logoVisible, setLogoVisible] = useState(introSkipped);
  useEffect(() => {
    if (introSkipped) {
      setLogoVisible(true);
      return;
    }
    const onDone = () => setLogoVisible(true);
    window.addEventListener("preloader:done", onDone);
    return () => window.removeEventListener("preloader:done", onDone);
  }, [introSkipped]);

  // Scrolled state ; prefer Lenis' scroll event, fall back to window scroll.
  useEffect(() => {
    if (lenis) {
      const onScroll = ({ scroll }) => setScrolled(scroll > 40);
      lenis.on("scroll", onScroll);
      return () => lenis.off("scroll", onScroll);
    }
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [lenis]);

  // Active section highlighting via IntersectionObserver.
  useEffect(() => {
    const ids = navLinks.map((l) => l.to);
    const sections = ids
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    if (!sections.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  // Hide the navbar "Book a Call" CTA while the Hero is on screen ; the Hero
  // carries its own prominent call to action, so the nav one is redundant there.
  useEffect(() => {
    const hero = document.getElementById("hero");
    if (!hero) return;
    const observer = new IntersectionObserver(
      ([entry]) => setHeroVisible(entry.isIntersecting),
      { threshold: 0 }
    );
    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  const scrollTo = (target) => {
    const el =
      target === "hero"
        ? document.body
        : document.getElementById(target);
    if (!el) return;
    if (lenis) {
      lenis.scrollTo(target === "hero" ? 0 : el, { offset: -80 });
    } else {
      const top =
        target === "hero"
          ? 0
          : el.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
    }
  };

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 select-none transition-all duration-300 ${
        scrolled
          ? "bg-void/80 backdrop-blur-md shadow-sm border-b border-white/10"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-container mx-auto px-8 lg:px-16">
        <div className="flex items-center justify-between h-[80px]">
          {/* Logo */}
          <button
            id="nav-logo-target"
            type="button"
            onClick={() => scrollTo("hero")}
            className="cursor-pointer bg-transparent border-0 p-0"
            aria-label="Back to top"
          >
            {/* Hidden until the Preloader hands off (kept in layout via
                `invisible` so it still defines the flight's target rect). */}
            <span
              className={`font-display font-extrabold text-white text-[26px] tracking-tight leading-none ${
                logoVisible ? "" : "invisible"
              }`}
            >
              kartar<span className="autonomous-gradient">AI</span>
            </span>
          </button>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-2">
            {navLinks.map((link) => (
              <button
                key={link.to}
                type="button"
                onClick={() => scrollTo(link.to)}
                className={`px-5 py-2.5 font-display text-[15px] font-semibold cursor-pointer rounded-lg transition-colors bg-transparent border-0 ${
                  active === link.to
                    ? "text-white"
                    : "text-white/60 hover:text-white"
                }`}
              >
                {link.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
          <div className="hidden md:block"><NainaButton {...naina} /></div>
          <div className="md:hidden"><NainaButton {...naina} compact /></div>
          {/* CTA ; hidden while the Hero (its own CTA) is on screen */}
          <a
          href="#contact"
            aria-hidden={heroVisible}
            tabIndex={heroVisible ? -1 : undefined}
            className={`hidden md:inline-flex px-7 py-3 bg-saffron hover:bg-saffron-light text-white font-display text-[15px] font-semibold rounded-pill transition-all duration-300 ${
              heroVisible
                ? "opacity-0 pointer-events-none"
                : "opacity-100"
            }`}
          >
            Book a Call
          </a>

          {/* Mobile toggle */}
          <button
            id="mobile-menu-toggle"
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden min-w-11 min-h-11 flex items-center justify-center text-2xl text-white"
            aria-label="Toggle menu"
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
          >
            {mobileOpen ? <HiX /> : <HiMenuAlt3 />}
          </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div id="mobile-navigation" onKeyDown={e=>{if(e.key==='Escape'){setMobileOpen(false);document.getElementById('mobile-menu-toggle')?.focus();}}} className="md:hidden bg-void/95 backdrop-blur-md border-t border-white/10 px-6 py-4">
          <div className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <button
                key={link.to}
                type="button"
                onClick={() => {
                  scrollTo(link.to);
                  setMobileOpen(false);
                }}
                className="text-left px-4 py-3 font-display text-[16px] font-semibold text-white/70 hover:text-white hover:bg-white/5 rounded-lg cursor-pointer transition-colors bg-transparent border-0"
              >
                {link.label}
              </button>
            ))}
            <a
              href="#contact"
              onClick={() => setMobileOpen(false)}
              className="mt-2 px-5 py-3 bg-saffron text-white font-display text-[16px] font-semibold rounded-pill text-center transition-colors hover:bg-saffron-light"
            >
              Book a Call
            </a>
          </div>
        </div>
      )}
    </nav>
  );
}
