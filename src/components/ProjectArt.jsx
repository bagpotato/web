import { useEffect, useRef } from 'react';
import { useMotion } from '../hooks/useMotion.jsx';

// `fill` lets the drawing bleed to the edges instead of fitting inside them.
export default function ProjectArt({ Art, canvas, play = true, fill = false }) {
  const svg = useRef(null);
  const { paused } = useMotion();
  const still = paused || !play;

  // CSS animations stop through [data-still]; the ones written inside the SVG need this call.
  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    if (still) {
      // Stop a couple of seconds in: at zero, the travelling dots are still parked in the corner.
      el.setCurrentTime(Art.rest ?? 2);
      el.pauseAnimations();
    } else {
      el.unpauseAnimations();
    }
  }, [still, Art]);

  if (canvas) return <Art key={String(still)} still={still} />;
  return <svg ref={svg} viewBox={Art.box ?? '0 0 400 240'} preserveAspectRatio={fill ? 'xMidYMid slice' : undefined} className="h-full w-full" data-still={still || undefined} aria-hidden="true"><Art /></svg>;
}
