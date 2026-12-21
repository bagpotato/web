import { useEffect, useRef } from 'react';
import { useMotion } from '../hooks/useMotion.jsx';

export default function ProjectArt({ Art, canvas }) {
  const svg = useRef(null);
  const { paused } = useMotion();

  // CSS animations stop through [data-paused]; the ones written inside the SVG need this call.
  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    if (paused) {
      // Stop a couple of seconds in: at zero, the travelling dots are still parked in the corner.
      el.setCurrentTime(2);
      el.pauseAnimations();
    } else {
      el.unpauseAnimations();
    }
  }, [paused]);

  if (canvas) return <Art key={String(paused)} still={paused} />;
  return <svg ref={svg} viewBox="0 0 400 240" className="h-full w-full" aria-hidden="true"><Art /></svg>;
}
