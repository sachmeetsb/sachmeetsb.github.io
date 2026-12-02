import React, {useEffect, useRef} from 'react';
import {useReducedMotion} from '../lib/useReducedMotion';
import {attachPlusField} from '../lib/plusField';

// The pluses are drawn in full white and faded by the canvas's own opacity,
// matching the old static pattern's colour while keeping smooth fades.
const PATTERN_OPACITY = 0.018;

export default function HeroPlusField({paused}) {
  const canvas = useRef(null);
  const controller = useRef(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    const dispose = attachPlusField(canvas.current, {paused: true, still: reduced});
    controller.current = dispose;
    return () => { dispose(); controller.current = null; };
  }, [reduced]);
  useEffect(() => { controller.current?.setPaused(paused); }, [paused, reduced]);
  return <canvas ref={canvas} data-hero-plus-field aria-hidden="true"
    className="absolute inset-0 w-full h-full pointer-events-none" style={{opacity: PATTERN_OPACITY}} />;
}
