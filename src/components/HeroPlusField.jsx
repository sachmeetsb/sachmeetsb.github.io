import React, {useEffect, useRef} from 'react';
import {useReducedMotion} from '../lib/useReducedMotion';
import {attachPlusField} from '../lib/plusField';

// The pluses are drawn in full white and faded by the canvas's own opacity,
// keeping smooth fades. The old pattern's 1.8% was only ~4 levels above the
// background, invisible on many screens; 7% shows as a quiet texture.
const PATTERN_OPACITY = 0.07;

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
