import React from "react";
import { HiArrowRight } from "react-icons/hi";
import Section, { SectionHeader } from "./motion/Section";
import SpotlightCard from "./motion/SpotlightCard";
import { Reveal } from "./motion/Reveal";
import { labs } from "../data/labs";

const REVEAL_STAGGER_SECONDS = 0.06;

// Each card is a plain link to a generated static page (/labs/<slug>/),
// so the research pages stay crawlable and readable without JavaScript.
function LabCard({ lab, index }) {
  return (
    <Reveal delay={index * REVEAL_STAGGER_SECONDS} className="h-full">
      <SpotlightCard
        as="a"
        href={`/labs/${lab.slug}/`}
        className="flex h-full flex-col p-7 md:p-8 text-white no-underline"
      >
        <span className="font-mono text-[12px] tracking-[0.14em] uppercase text-white/50 mb-4 block">
          {lab.area}
        </span>
        <h3 className="font-display font-bold text-[22px] md:text-[24px] leading-tight mb-3">
          {lab.shortTitle}
        </h3>
        <p className="text-white/65 text-[16px] leading-relaxed mb-6 flex-1">
          {lab.summary}
        </p>
        <span className="flex items-center justify-between gap-4 text-[14px]">
          <span className="text-white/50">{lab.status}</span>
          <span className="inline-flex items-center gap-1.5 font-display font-semibold text-saffron-core">
            Read <HiArrowRight aria-hidden="true" />
          </span>
        </span>
      </SpotlightCard>
    </Reveal>
  );
}

export default function Labs() {
  return (
    <Section id="labs" className="py-20 md:py-28">
      <SectionHeader label="Labs">
        Research we run alongside the products: a one-operator language for
        mathematics, chips built from it, AI safety, and open problems in
        number theory and analysis. Each page says what is proved, what is
        measured and what is still open.
      </SectionHeader>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {labs.map((lab, index) => (
          <LabCard key={lab.slug} lab={lab} index={index} />
        ))}
        <Reveal delay={labs.length * REVEAL_STAGGER_SECONDS} className="h-full">
          <a
            href="/labs/"
            className="flex h-full min-h-[200px] flex-col justify-center rounded-card border border-dashed border-white/20 p-7 md:p-8 text-white/70 hover:text-white hover:border-white/40 transition-colors"
          >
            <span className="font-display font-bold text-[22px] mb-2">All Labs work</span>
            <span className="text-[16px]">One page with every experiment and its evidence.</span>
          </a>
        </Reveal>
      </div>
    </Section>
  );
}
