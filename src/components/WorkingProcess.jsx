import React, { useRef } from "react";
import { motion, useMotionValue, useScroll, useTransform } from "framer-motion";
import { SectionHeader } from "./motion/Section";
import { Stagger, StaggerItem } from "./motion/Reveal";
import { useReducedMotion } from "../lib/useReducedMotion";
import FdeScene, { BEAT_LENGTH, OutcomeMeter } from "./process/FdeScene";

// One step per beat of the scene, in the same order.
const steps = [
  {
    title: "Sign and scope",
    description: "One workflow, one written scope, one contract.",
  },
  {
    title: "Embed with your team",
    description: "A Kartar engineer joins your people and learns how the work runs.",
  },
  {
    title: "Build together",
    description: "Manual handoffs become an agent, tested on your real cases.",
  },
  {
    title: "Automate and hand over",
    description: "The flow runs, your people approve critical outputs, and your team owns it.",
  },
];

/*
 * The section is a tall scroll track with a full-screen frame stuck to the top. While the
 * frame is pinned, scrolling plays the story instead of moving the page; once the track runs
 * out the page scrolls on. The story occupies the middle of the track so the opening and the
 * finished state each hold still briefly.
 */
const PINNED_TRACK_HEIGHT = "h-[300svh]";
const STORY_START = 0.06;
const STORY_END = 0.9;
// How much story progress a step takes to light up once its beat begins.
const ACTIVATION_SPAN = 0.06;
// How much story progress a caption takes to cross-fade into the next one.
const CAPTION_FADE = 0.03;
const STEP_STAGGER_SECONDS = 0.12;
const FULLY_PLAYED = 1;
// Everything in the pinned frame except the scene takes about 30rem (heading, meter, cards,
// navbar clearance); capping the scene at the rest keeps the frame within short screens.
const PINNED_SCENE_MAX_HEIGHT = "max-h-[calc(100svh-30rem)]";

/** Story progress at which step `index`'s beat begins. */
function stepPosition(index) {
  return index * BEAT_LENGTH;
}

const LAST_STEP_POSITION = stepPosition(steps.length - 1);

function stepNumber(index) {
  return String(index + 1).padStart(2, "0");
}

function ProcessStep({ step, index, progress }) {
  const position = stepPosition(index);
  const lit = useTransform(progress, [Math.max(0, position - ACTIVATION_SPAN), position], [0, 1]);

  return (
    <StaggerItem as="li" className="relative pt-12">
      {/* Node on the progress line: an outlined ring with a saffron fill that fades in. */}
      <span
        aria-hidden="true"
        className="absolute left-0 top-0 flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-void"
      >
        <motion.span style={{ opacity: lit }} className="absolute inset-0 rounded-full bg-saffron shadow-glow-saffron" />
        <span className="relative font-mono text-xs text-white">{stepNumber(index)}</span>
      </span>

      <article className="relative h-full rounded-3xl border border-white/10 bg-surface-mid p-5">
        <motion.span
          aria-hidden="true"
          style={{ opacity: lit }}
          className="pointer-events-none absolute inset-0 rounded-3xl border border-saffron/50"
        />
        <h3 className="font-display text-xl font-semibold text-white text-balance">{step.title}</h3>
        <p className="mt-2 text-sm text-white/65 text-pretty">{step.description}</p>
      </article>
    </StaggerItem>
  );
}

/** Four cards on one row, joined by a line that fills as the story plays. */
function StepCards({ progress, className = "" }) {
  const lineScale = useTransform(progress, [0, LAST_STEP_POSITION], [0, 1]);
  return (
    <div className={`relative ${className}`}>
      {/* With four columns and a 24px gap the last node's centre sits 25% minus 34px
          (24px gap × 3/4 + 16px half node) from the right. */}
      <div aria-hidden="true" className="absolute left-4 right-[calc(25%-34px)] top-[15px] hidden h-0.5 bg-white/10 lg:block">
        <motion.div style={{ scaleX: lineScale }} className="h-full w-full origin-left bg-saffron" />
      </div>
      <Stagger as="ol" stagger={STEP_STAGGER_SECONDS} className="relative grid grid-cols-1 gap-4 lg:grid-cols-4 lg:gap-6">
        {steps.map((step, index) => (
          <ProcessStep key={step.title} step={step} index={index} progress={progress} />
        ))}
      </Stagger>
    </div>
  );
}

function StepCaption({ step, index, progress }) {
  const start = stepPosition(index);
  const end = stepPosition(index + 1);
  const isFirst = index === 0;
  const isLast = index === steps.length - 1;
  // The first caption is showing from the start and the last one stays once it arrives.
  const input = [start - CAPTION_FADE, start, end - CAPTION_FADE, end];
  const output = [isFirst ? 1 : 0, 1, 1, isLast ? 1 : 0];
  const opacity = useTransform(progress, input, output);
  return (
    <motion.article style={{ opacity }} className="col-start-1 row-start-1 rounded-3xl border border-saffron/50 bg-surface-mid p-5">
      <p className="font-mono text-xs text-saffron-core">
        {stepNumber(index)} / {stepNumber(steps.length - 1)}
      </p>
      <h3 className="mt-2 font-display text-xl font-semibold text-white text-balance">{step.title}</h3>
      <p className="mt-2 text-sm text-white/65 text-pretty">{step.description}</p>
    </motion.article>
  );
}

/** Small screens can't fit four cards in a pinned frame, so one caption follows the current step. */
function StepCaptions({ progress, className = "" }) {
  return (
    <div className={`grid ${className}`}>
      {steps.map((step, index) => (
        <StepCaption key={step.title} step={step} index={index} progress={progress} />
      ))}
    </div>
  );
}

export default function WorkingProcess() {
  const trackRef = useRef(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start start", "end end"] });
  const storyProgress = useTransform(scrollYProgress, [STORY_START, STORY_END], [0, 1]);
  // With reduced motion nothing pins and every animation reads a story that is already complete.
  const fullyPlayed = useMotionValue(FULLY_PLAYED);
  const progress = reduced ? fullyPlayed : storyProgress;

  const trackClassName = reduced ? "relative py-6 md:py-8" : `relative ${PINNED_TRACK_HEIGHT}`;
  // pt-20 keeps the pinned content clear of the fixed navbar.
  const frameClassName = reduced ? "" : "sticky top-0 flex h-svh flex-col justify-center pt-20 pb-6";

  return (
    <section id="process" ref={trackRef} className={trackClassName}>
      <div className={frameClassName}>
        <div className="relative z-10 max-w-container mx-auto w-full px-8 lg:px-16">
          <SectionHeader label="Consulting Process" className="!mb-6 md:!mb-8">
            How a forward deployed engineer turns one manual workflow into an automated one.
          </SectionHeader>

          <div className="mb-6 rounded-3xl border border-white/10 bg-surface-mid p-3 sm:p-6">
            <FdeScene progress={progress} reduced={reduced} className={reduced ? "" : PINNED_SCENE_MAX_HEIGHT} />
            <div className="mt-3 sm:mt-4">
              <OutcomeMeter progress={progress} />
            </div>
          </div>

          {reduced ? (
            <StepCards progress={progress} />
          ) : (
            <>
              <StepCards progress={progress} className="hidden lg:block" />
              <StepCaptions progress={progress} className="lg:hidden" />
            </>
          )}
        </div>
      </div>
    </section>
  );
}
