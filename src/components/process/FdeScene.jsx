import React, { useRef } from "react";
import { motion, useInView, useTransform } from "framer-motion";

/*
 * The forward deployed engineer story, scrubbed by scroll progress (0 → 1):
 *   0.00–0.25  a contract is signed
 *   0.25–0.50  the Kartar engineer (K) walks over and joins the client's team
 *   0.50–0.75  they work together while documents still move desk to desk by hand
 *   0.75–1.00  the handoffs become one automated flow; a person approves the result
 * Ambient loops (papers hopping, packets flowing) only run while the scene is visible.
 *
 * Framer writes animated x/y/scale as a CSS transform, which replaces an SVG transform
 * attribute on the same element; so position with a plain <g> and animate a child.
 */

export const BEAT_LENGTH = 0.25;

// Cropped to the area the story uses, so the figures stay as large as possible on phones.
const VIEWBOX = { x: 40, y: 60, width: 830, height: 250 };
const DESK_X = [300, 460, 620, 780];
const KARTAR_DESK_X = DESK_X[2];
const KARTAR_START_X = 70;
const HEAD_Y = 184;
const DESK_TOP_Y = 238;
const FLOOR_Y = 300;
const RAIL_Y = 112;
const RAIL_START_X = 250;
const RAIL_END_X = 840;

const COLORS = {
  person: "#F4F1FF",
  personShade: "#CFC8E6",
  kartar: "#FF5E0E",
  kartarShade: "#C2470A",
  desk: "#3A2C66",
  deskLeg: "#2A1F4D",
  screen: "#140E28",
  line: "rgba(255,255,255,0.18)",
};

// Progress windows for each moment, in scroll progress units.
const WINDOWS = {
  signature: [0.04, 0.18],
  stamp: [0.17, 0.21],
  contractExit: [0.24, 0.3],
  walk: [0.27, 0.45],
  welcome: [0.44, 0.47, 0.5],
  collaborate: [0.5, 0.56, 0.7, 0.77],
  manualFade: [0.66, 0.74],
  automate: [0.72, 0.8],
  approve: [0.86, 0.92],
};
const WALK_STEP_COUNT = 10;
const WALK_BOB_HEIGHT = 6;

/** Keyframes that bob the walker up and down once per step while the walk window scrubs. */
function walkBobKeyframes() {
  const [start, end] = WINDOWS.walk;
  const input = Array.from({ length: WALK_STEP_COUNT + 1 }, (_, i) => start + ((end - start) * i) / WALK_STEP_COUNT);
  const output = input.map((_, i) => (i % 2 ? -WALK_BOB_HEIGHT : 0));
  return [input, output];
}

function Figure({ x, color, shade, label }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <rect x={-13} y={250} width={10} height={FLOOR_Y - 250} rx={5} fill={shade} />
      <rect x={3} y={250} width={10} height={FLOOR_Y - 250} rx={5} fill={shade} />
      <rect x={-18} y={202} width={36} height={54} rx={15} fill={color} />
      <circle cx={0} cy={HEAD_Y} r={15} fill={color} />
      {label && (
        <text x={0} y={236} textAnchor="middle" fontSize={20} fontWeight={700} fill="#fff" fontFamily="Plus Jakarta Sans, sans-serif">
          {label}
        </text>
      )}
    </g>
  );
}

function Desk({ x, children }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <rect x={-56} y={DESK_TOP_Y + 10} width={6} height={FLOOR_Y - DESK_TOP_Y - 10} fill={COLORS.deskLeg} />
      <rect x={50} y={DESK_TOP_Y + 10} width={6} height={FLOOR_Y - DESK_TOP_Y - 10} fill={COLORS.deskLeg} />
      <rect x={-62} y={DESK_TOP_Y} width={124} height={10} rx={4} fill={COLORS.desk} />
      <rect x={-20} y={DESK_TOP_Y - 18} width={40} height={18} rx={3} fill={COLORS.screen} stroke={COLORS.line} />
      {children}
    </g>
  );
}

function Paper({ x = 0, y = 0 }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-7} y={-9} width={14} height={18} rx={2} fill={COLORS.person} />
      <rect x={-4} y={-5} width={8} height={1.5} fill={COLORS.personShade} />
      <rect x={-4} y={-1} width={8} height={1.5} fill={COLORS.personShade} />
      <rect x={-4} y={3} width={5} height={1.5} fill={COLORS.personShade} />
    </g>
  );
}

function Contract({ progress }) {
  const signature = useTransform(progress, WINDOWS.signature, [0, 1]);
  const stamp = useTransform(progress, WINDOWS.stamp, [0, 1]);
  const opacity = useTransform(progress, WINDOWS.contractExit, [1, 0]);
  const lift = useTransform(progress, WINDOWS.contractExit, [0, -24]);
  return (
    <motion.g style={{ opacity, y: lift }}>
      <g transform="translate(110 70)">
        <rect width={130} height={160} rx={8} fill={COLORS.person} />
        <rect x={16} y={20} width={70} height={8} rx={4} fill={COLORS.personShade} />
        {[44, 58, 72, 86].map((lineY) => (
          <rect key={lineY} x={16} y={lineY} width={lineY === 86 ? 60 : 98} height={4} rx={2} fill={COLORS.personShade} />
        ))}
        <rect x={16} y={136} width={98} height={1.5} fill={COLORS.personShade} />
        <motion.path
          d="M20 128 C 30 108, 38 140, 48 122 S 66 112, 72 128 S 92 116, 108 124"
          fill="none"
          stroke={COLORS.kartar}
          strokeWidth={3}
          strokeLinecap="round"
          style={{ pathLength: signature }}
        />
        <g transform="translate(124 6)">
          <motion.g style={{ scale: stamp, opacity: stamp }}>
            <circle r={16} fill={COLORS.kartar} />
            <path d="M-7 0 L-2 5 L7 -5" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
          </motion.g>
        </g>
      </g>
    </motion.g>
  );
}

function KartarEngineer({ progress }) {
  const walkX = useTransform(progress, WINDOWS.walk, [0, KARTAR_DESK_X - KARTAR_START_X]);
  const [bobInput, bobOutput] = walkBobKeyframes();
  const bob = useTransform(progress, bobInput, bobOutput);
  return (
    <motion.g style={{ x: walkX, y: bob }}>
      <Figure x={KARTAR_START_X} color={COLORS.kartar} shade={COLORS.kartarShade} label="K" />
    </motion.g>
  );
}

function TeamMember({ x, progress }) {
  // A small hop to welcome the engineer when they arrive.
  const hop = useTransform(progress, WINDOWS.welcome, [0, -10, 0]);
  return (
    <motion.g style={{ y: hop }}>
      <Figure x={x} color={COLORS.person} shade={COLORS.personShade} />
    </motion.g>
  );
}

/** A document carried by hand between two desks, on a slow repeating arc. */
function ManualHandoff({ fromX, toX, arcHeight, duration, delay, playing }) {
  const restY = DESK_TOP_Y - 26;
  return (
    <motion.g
      initial={{ x: fromX, y: restY }}
      animate={playing ? { x: [fromX, (fromX + toX) / 2, toX], y: [restY, restY - arcHeight, restY] } : undefined}
      transition={{ duration, delay, repeat: Infinity, repeatDelay: 0.8, ease: "easeInOut" }}
    >
      <Paper />
    </motion.g>
  );
}

function ManualWork({ progress, playing }) {
  const opacity = useTransform(progress, WINDOWS.manualFade, [1, 0]);
  return (
    <motion.g style={{ opacity }}>
      {/* A backlog waiting on the first desk. */}
      <Paper x={DESK_X[0] - 40} y={DESK_TOP_Y - 10} />
      <Paper x={DESK_X[0] - 38} y={DESK_TOP_Y - 16} />
      <Paper x={DESK_X[0] - 41} y={DESK_TOP_Y - 22} />
      <ManualHandoff fromX={DESK_X[0]} toX={DESK_X[1]} arcHeight={50} duration={2.6} delay={0} playing={playing} />
      <ManualHandoff fromX={DESK_X[1]} toX={DESK_X[3]} arcHeight={80} duration={3.4} delay={1.2} playing={playing} />
    </motion.g>
  );
}

function Collaboration({ progress }) {
  const opacity = useTransform(progress, WINDOWS.collaborate, [0, 1, 1, 0]);
  const arc = (fromX, toX) => `M${fromX} ${HEAD_Y - 24} Q ${(fromX + toX) / 2} ${HEAD_Y - 70} ${toX} ${HEAD_Y - 24}`;
  return (
    <motion.g style={{ opacity }} fill="none" stroke={COLORS.kartar} strokeWidth={2} strokeDasharray="4 6" strokeLinecap="round">
      <path d={arc(KARTAR_DESK_X, DESK_X[1])} />
      <path d={arc(KARTAR_DESK_X, DESK_X[3])} />
    </motion.g>
  );
}

function KartarScreen({ progress }) {
  const opacity = useTransform(progress, [WINDOWS.collaborate[0], WINDOWS.collaborate[1]], [0, 1]);
  return (
    <g transform={`translate(${KARTAR_DESK_X} ${DESK_TOP_Y - 18})`}>
      <motion.g style={{ opacity }}>
        <rect x={-15} y={4} width={16} height={2} rx={1} fill={COLORS.kartar} />
        <rect x={-12} y={8} width={22} height={2} rx={1} fill="#fff" opacity={0.6} />
        <rect x={-12} y={12} width={12} height={2} rx={1} fill={COLORS.kartar} />
      </motion.g>
    </g>
  );
}

const PACKET_COUNT = 3;
const PACKET_SECONDS = 1.4;

function Automation({ progress, playing }) {
  const opacity = useTransform(progress, WINDOWS.automate, [0, 1]);
  const agentScale = useTransform(progress, WINDOWS.automate, [0.4, 1]);
  const approve = useTransform(progress, WINDOWS.approve, [0, 1]);
  return (
    <motion.g style={{ opacity }}>
      <line x1={RAIL_START_X} y1={RAIL_Y} x2={RAIL_END_X} y2={RAIL_Y} stroke={COLORS.kartar} strokeWidth={3} strokeLinecap="round" />
      {DESK_X.map((x) => (
        <line key={x} x1={x} y1={RAIL_Y} x2={x} y2={HEAD_Y - 22} stroke={COLORS.kartar} strokeWidth={2} strokeOpacity={0.5} strokeDasharray="3 5" />
      ))}
      {Array.from({ length: PACKET_COUNT }, (_, index) => (
        <motion.circle
          key={index}
          r={5}
          cy={RAIL_Y}
          fill="#fff"
          initial={{ x: RAIL_START_X, opacity: 0 }}
          animate={playing ? { x: [RAIL_START_X, RAIL_END_X], opacity: [0, 1, 1, 0] } : undefined}
          transition={{ duration: PACKET_SECONDS, delay: (index * PACKET_SECONDS) / PACKET_COUNT, repeat: Infinity, ease: "linear" }}
        />
      ))}
      {/* The agent the engineer built, sitting on the flow above their desk. */}
      <g transform={`translate(${KARTAR_DESK_X} ${RAIL_Y})`}>
        <motion.g style={{ scale: agentScale }}>
          <rect x={-30} y={-22} width={60} height={44} rx={12} fill={COLORS.kartar} />
          <path d="M0 -12 L4 -4 L12 0 L4 4 L0 12 L-4 4 L-12 0 L-4 -4 Z" fill="#fff" />
        </motion.g>
      </g>
      {/* A person on the team approves the finished outcome. */}
      <g transform={`translate(${DESK_X[3] + 34} ${HEAD_Y - 30})`}>
        <motion.g style={{ scale: approve, opacity: approve }}>
          <circle r={14} fill="#fff" />
          <path d="M-6 0 L-2 4 L6 -5" fill="none" stroke={COLORS.kartar} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
        </motion.g>
      </g>
    </motion.g>
  );
}

export default function FdeScene({ progress, reduced, className = "" }) {
  const sceneRef = useRef(null);
  const inView = useInView(sceneRef, { margin: "100px" });
  const playing = inView && !reduced;

  return (
    <svg
      ref={sceneRef}
      viewBox={`${VIEWBOX.x} ${VIEWBOX.y} ${VIEWBOX.width} ${VIEWBOX.height}`}
      className={`h-auto w-full ${className}`}
      role="img"
      aria-label="A contract is signed, a Kartar engineer joins the client's team, they work together, and manual handoffs become one automated flow that a person approves."
    >
      <line x1={VIEWBOX.x} y1={FLOOR_Y} x2={VIEWBOX.x + VIEWBOX.width} y2={FLOOR_Y} stroke={COLORS.line} strokeWidth={2} />
      <Contract progress={progress} />
      <Automation progress={progress} playing={playing} />
      <Collaboration progress={progress} />
      {DESK_X.filter((x) => x !== KARTAR_DESK_X).map((x) => (
        <TeamMember key={x} x={x} progress={progress} />
      ))}
      <KartarEngineer progress={progress} />
      {DESK_X.map((x) => (
        <Desk key={x} x={x} />
      ))}
      <KartarScreen progress={progress} />
      <ManualWork progress={progress} playing={playing} />
    </svg>
  );
}

/** Shrinking "time to completed outcome" bar; relative labels only, no measured figures. */
export function OutcomeMeter({ progress }) {
  const barScale = useTransform(progress, [0, 0.5, 0.75, 1], [1, 0.92, 0.6, 0.18]);
  const automatedOpacity = useTransform(progress, WINDOWS.automate, [0, 1]);
  const daysOpacity = useTransform(progress, [0.8, 0.86], [1, 0]);
  const hoursOpacity = useTransform(progress, [0.8, 0.86], [0, 1]);
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <span className="w-full text-xs font-medium uppercase tracking-[0.14em] text-white/50 sm:w-auto sm:shrink-0">Time to completed outcome</span>
      <div className="relative h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-white/10">
        <motion.div style={{ scaleX: barScale }} className="absolute inset-0 origin-left rounded-full bg-white/40" />
        <motion.div style={{ scaleX: barScale, opacity: automatedOpacity }} className="absolute inset-0 origin-left rounded-full bg-saffron" />
      </div>
      <span className="relative w-12 shrink-0 text-right font-display text-base font-semibold text-white">
        <motion.span style={{ opacity: daysOpacity }} className="absolute inset-0">Days</motion.span>
        <motion.span style={{ opacity: hoursOpacity }} className="absolute inset-0 text-saffron-core">Hours</motion.span>
        <span className="invisible">Hours</span>
      </span>
    </div>
  );
}
