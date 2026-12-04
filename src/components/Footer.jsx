import React from "react";
import { products } from "../data/portfolio";
import EmailContact from './EmailContact';

export default function Footer() {
  return (
    <footer id="footer" className="bg-void pt-20 pb-10 overflow-hidden">
      <div className="max-w-container mx-auto px-8 lg:px-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1fr_1.4fr_1fr] gap-12 mb-16">
          <div>
            <blockquote className="font-display text-[30px] md:text-[34px] font-extrabold leading-tight text-white" style={{ letterSpacing: "-1px" }}>
              <p>“The only way is <span className="autonomous-gradient">forward</span>”</p>
            </blockquote>
            <p className="mt-5 text-white/65 text-[16px] max-w-xs">AI products and engineering from Kartar AI Labs.</p>
            <a href="#contact" className="inline-flex mt-6 px-7 py-3 bg-saffron hover:bg-saffron-light text-white font-display font-semibold rounded-pill">Book a Call</a>
          </div>
          <nav aria-label="Footer products">
            <h2 className="font-mono text-[12px] tracking-[0.12em] uppercase text-white/60 mb-5">Products</h2>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-2">
              {products.map(p => <li key={p.slug}><a href={`/products/${p.slug}/`} className="inline-flex items-center min-h-11 text-white/70 hover:text-white font-display text-[15px] leading-relaxed">{p.name}</a></li>)}
            </ul>
          </nav>
          <div>
            <nav aria-label="Footer navigation" className="grid grid-cols-2 gap-3 mb-8">
              <a href="#portfolio">Products</a><a href="/labs/">Labs</a>
              <a href="#process">Consulting</a><a href="#services">Verticals</a>
              <a href="#team">About</a><a href="#contact">Book a Call</a>
              <a href="/privacy/">Privacy</a>
            </nav>
            <EmailContact className="text-white/75 hover:text-white" />
            <a className="inline-flex min-h-11 items-center text-saffron-core" href="https://www.linkedin.com/company/kartar-ai/" target="_blank" rel="noopener noreferrer">Kartar on LinkedIn ↗</a>
          </div>
        </div>
        <a href="#hero" aria-label="Kartar AI Labs — back to top" className="footer-wordmark flex items-baseline border-t border-white/10 pt-10 pb-8 font-display font-extrabold leading-none text-white whitespace-nowrap">
          <span>kartar<span className="autonomous-gradient">AI</span>Labs</span>
          {/* Points forward, as the quote says, running out to the screen's edge. */}
          <svg className="footer-wordmark-arrow" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
            <polygon points="0,0 100,50 0,100" fill="currentColor" />
          </svg>
        </a>
        <p className="border-t border-white/10 pt-7 text-[13px] text-white/60">© {new Date().getFullYear()} Kartar AI Labs.</p>
      </div>
    </footer>
  );
}
