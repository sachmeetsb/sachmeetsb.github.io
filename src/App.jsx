import React, { useCallback, useEffect, useLayoutEffect } from "react";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import { useVapiCall } from "./lib/useVapiCall";
import { getCurrentView } from "./lib/pageContext";
import { buildNainaGuide } from "./lib/nainaGuide";
import { products } from "./data/portfolio";
import { productIndustries } from "./data/productIndustries";
import { labs } from "./data/labs";
// CustomsIQ demo hidden for now
// import ScrollScrubShowcase from "./components/ScrollScrubShowcase";
import Services from "./components/Services";
import Portfolio from "./components/Portfolio";
import CtaBanner from "./components/CtaBanner";
import Labs from "./components/Labs";
import WorkingProcess from "./components/WorkingProcess";
import Team from "./components/Team";
import Contact from "./components/ContactForm";
import Footer from "./components/Footer";
import Preloader from "./components/Preloader";
import CustomCursor from "./components/CustomCursor";

function App() {
  // Remove the HTML boot shell only after React's own first frame is ready.
  useLayoutEffect(() => {
    clearTimeout(window.__kartarBootTimeout);
    document.documentElement.classList.remove("app-pending");
  }, []);

  // Direct product-page booking links arrive before React mounts the target.
  // Resolve the anchor again after the intro releases scrolling.
  useEffect(() => {
    const followHash = () => {
      const target = document.getElementById(window.location.hash.slice(1));
      target?.scrollIntoView({block:'start',behavior:'auto'});
    };
    window.addEventListener('preloader:done', followHash);
    const frame = requestAnimationFrame(followHash);
    return () => {window.removeEventListener('preloader:done', followHash);cancelAnimationFrame(frame);};
  }, []);

  // Naina's mic button in the navbar starts and ends a Vapi voice call.
  const { status, speaking, start, stop } = useVapiCall();
  const callActive = status === "active" || status === "connecting";

  const toggleNaina = useCallback(() => {
    if (callActive) {
      stop();
      return;
    }
    const view = getCurrentView();
    start({
      pageContent: buildNainaGuide({ products, industries: productIndustries, labs }),
      currentSection: `${view.label} (${view.scrollPct}% down the page)`,
    });
  }, [callActive, start, stop]);

  return (
    <div className="App relative min-h-screen bg-void">
      <Preloader />
      <CustomCursor />
      <div className="grain-overlay" aria-hidden="true" />
      <Navbar naina={{ status, speaking, onToggle: toggleNaina }} />
      <main className="relative z-10">
        <Hero />
        {/* CustomsIQ demo hidden for now */}
        {/* <ScrollScrubShowcase /> */}
        <Portfolio />
        <Labs />
        <CtaBanner />
        <WorkingProcess />
        <Services />
        <Team />
        <Contact />
      </main>
      <div className="relative z-10">
        <Footer />
      </div>
    </div>
  );
}

export default App;
