import React from "react";
import { HiMicrophone, HiStop } from "react-icons/hi";

function statusText({ status, speaking }) {
  if (status === "connecting") return "Connecting…";
  if (status === "active") return speaking ? "Naina is speaking" : "Listening…";
  if (status === "error") return "Try Naina again";
  return "Ask Naina";
}

/**
 * Naina, the voice guide, lives in the navbar so she is reachable from every
 * section. One button starts the call and the same button ends it.
 */
export default function NainaButton({ status, speaking, onToggle, compact = false }) {
  const inCall = status === "active" || status === "connecting";
  const label = statusText({ status, speaking });
  const Icon = inCall ? HiStop : HiMicrophone;
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={inCall}
      aria-label={inCall ? `${label} End the call with Naina` : "Talk to Naina, the voice guide"}
      className={`group inline-flex min-h-11 items-center gap-2.5 rounded-pill border font-display text-[15px] font-semibold transition-colors ${
        compact ? "min-w-11 justify-center px-2" : "px-2 xl:pl-2 xl:pr-4"
      } ${inCall ? "border-saffron bg-saffron/15 text-white" : "border-white/25 text-white/85 hover:border-white/50 hover:text-white"}`}
    >
      <span className="relative flex h-7 w-7 items-center justify-center rounded-full bg-saffron text-white">
        {inCall && !speaking && <span aria-hidden="true" className="absolute inset-0 rounded-full bg-saffron/60 animate-ping" />}
        <Icon aria-hidden="true" className="relative text-[16px]" />
      </span>
      {!compact && <span aria-hidden="true" className="hidden xl:inline">{label}</span>}
    </button>
  );
}
