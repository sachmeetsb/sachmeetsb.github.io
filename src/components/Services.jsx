import React from "react";
import { PiArrowRight, PiArrowUpRight } from "react-icons/pi";
import Section, { SectionHeader } from "./motion/Section";
import Reveal from "./motion/Reveal";

// Copy follows the October 2026 pitch deck (forward deployed engineering
// services) and the November 2026 GENESIS pitch (verticals on one shared
// platform), plus the product briefs they cite. Keep claims to what those sources
// support: no prices, client names or outcomes that are not yet confirmed.
const verticals = [
  {
    id: "consulting",
    audience: "For enterprises and MSMEs",
    title: "Forward deployed engineers",
    summary:
      "A Kartar engineer works inside your team on one workflow where people search scattered documents or move work between systems, from the first assessment to handover.",
    steps: [
      { name: "Embed", detail: "An engineer trained at Kartar joins your team and learns how the work actually runs" },
      { name: "Scope", detail: "A written plan of what to automate, what to fix first and what to leave alone" },
      { name: "Build and pilot", detail: "An agent on your own documents and tools, tested on representative cases" },
      { name: "Hand over", detail: "Answers keep their sources, your people approve critical outputs, and your team runs it" },
    ],
    note: "Scoped implementation fee, then support or usage fees.",
    cta: { label: "Book a scoping call", href: "#contact" },
    featured: true,
  },
  {
    id: "products",
    audience: "For legal, commerce and plant teams",
    title: "Vertical products",
    summary:
      "Software built for one industry at a time. Each starts with a pilot on your own case files, catalogue or spreadsheets.",
    links: [
      { name: "NyayaLegal", detail: "Indian legal research that cites its sources", href: "/products/nyayalegal/" },
      { name: "NyayaBox", detail: "The same research, deployed on your own machines", href: "/products/nyayabox/" },
      { name: "InstantConfig", detail: "Valid PC builds from a retailer’s own catalogue", href: "/products/instantconfig/" },
      { name: "DataMind", detail: "Plain language answers from Excel, run locally", href: "/products/datamind/" },
    ],
    cta: { label: "See all products", href: "#portfolio" },
  },
  {
    id: "labs",
    audience: "For research and hardware partners",
    title: "Labs",
    summary:
      "Applied research that becomes reusable platform capability. Every study states its question, its result and the next test.",
    links: [
      { name: "EML", detail: "One operator, from mathematical discovery to verified hardware", href: "/labs/eml/" },
      { name: "MODX", detail: "Flagging anomalous model behaviour with sparse autoencoders", href: "/labs/modx/" },
      { name: "Navier–Stokes", detail: "Geometric algebra formalised and checked in Lean", href: "/labs/navier-stokes/" },
    ],
    cta: { label: "Explore Labs", href: "#labs" },
  },
];

const EASE = "ease-[cubic-bezier(0.22,1,0.36,1)]";
const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron-core focus-visible:ring-offset-2 focus-visible:ring-offset-void";
const REVEAL_STAGGER_SECONDS = 0.08;

function StepList({ steps }) {
  return (
    <ol className="flex flex-col gap-2">
      {steps.map((step, index) => (
        <li key={step.name} className="flex gap-3 rounded-xl bg-white/[0.04] px-4 py-3">
          <span className="font-mono text-xs leading-5 text-saffron-core" aria-hidden="true">
            {String(index + 1).padStart(2, "0")}
          </span>
          <span>
            <span className="block text-sm font-semibold text-white">{step.name}</span>
            <span className="block text-sm text-white/60 text-pretty">{step.detail}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

function LinkList({ links }) {
  return (
    <ul className="flex flex-col gap-2">
      {links.map((link) => (
        <li key={link.href}>
          <a
            href={link.href}
            className={`group flex items-start justify-between gap-3 rounded-xl bg-white/[0.04] px-4 py-3 transition-colors duration-300 ${EASE} hover:bg-white/[0.09] active:scale-[0.98] ${FOCUS_RING}`}
          >
            <span>
              <span className="block text-sm font-semibold text-white">{link.name}</span>
              <span className="block text-sm text-white/60 text-pretty">{link.detail}</span>
            </span>
            <PiArrowUpRight
              aria-hidden="true"
              className={`mt-1 shrink-0 text-white/40 transition-transform duration-300 ${EASE} group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white`}
            />
          </a>
        </li>
      ))}
    </ul>
  );
}

function VerticalCard({ vertical }) {
  const border = vertical.featured ? "border-saffron/50" : "border-white/10";
  return (
    <article
      aria-labelledby={`vertical-${vertical.id}`}
      className={`flex h-full flex-col gap-6 rounded-3xl border ${border} bg-surface-mid p-8`}
    >
      <header className="flex flex-col gap-3">
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-white/50">{vertical.audience}</p>
        <h3 id={`vertical-${vertical.id}`} className="font-display text-2xl font-semibold text-white text-balance">
          {vertical.title}
        </h3>
        <p className="text-base text-white/70 text-pretty">{vertical.summary}</p>
      </header>

      <div className="flex-1">
        {vertical.steps ? <StepList steps={vertical.steps} /> : <LinkList links={vertical.links} />}
      </div>

      <footer className="flex flex-col gap-3">
        {vertical.note && <p className="text-xs text-white/50">{vertical.note}</p>}
        <a
          href={vertical.cta.href}
          className={`group inline-flex items-center gap-2 self-start rounded-pill py-2 text-base font-semibold text-saffron-core transition-colors duration-300 ${EASE} hover:text-white ${FOCUS_RING}`}
        >
          {vertical.cta.label}
          <PiArrowRight aria-hidden="true" className={`transition-transform duration-300 ${EASE} group-hover:translate-x-1`} />
        </a>
      </footer>
    </article>
  );
}

export default function Services() {
  return (
    <Section id="services" className="py-8 md:py-12">
      <SectionHeader label="Verticals">
        Three ways to work with Kartar, all on one platform: retrieval with source references,
        agents that act inside your connected tools, and review steps where people approve
        critical outputs.
      </SectionHeader>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {verticals.map((vertical, index) => (
          <Reveal key={vertical.id} delay={index * REVEAL_STAGGER_SECONDS} className="h-full">
            <VerticalCard vertical={vertical} />
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
