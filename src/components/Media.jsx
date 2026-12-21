import { useEffect, useRef } from 'react';
import { useMotion } from '../hooks/useMotion.jsx';

// A silent loop that only downloads and plays while it is on screen.
function Clip({ media }) {
  const ref = useRef(null);
  const { paused } = useMotion();

  useEffect(() => {
    const el = ref.current;
    if (paused) {
      el.pause();
      return undefined;
    }
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) el.play().catch(() => {});
      else el.pause();
    }, { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, [paused]);

  return <video ref={ref} src={media.src} poster={media.still} width={media.width} height={media.height} aria-label={media.alt} loading="lazy" preload="none" muted loop playsInline />;
}

export default function Media({ media, eager = false }) {
  const { paused } = useMotion();
  const { type, width, height, alt } = media;
  const size = { width, height };
  const load = eager ? { fetchPriority: 'high' } : { loading: 'lazy', decoding: 'async' };

  if (type === 'video') return <Clip media={media} />;
  if (type === 'animated') return <img src={paused ? media.still : media.src} alt={alt} {...size} {...load} />;
  if (type === 'themed') {
    // Both are in the page and CSS shows one; lazy loading keeps the hidden one from downloading.
    return (
      <>
        <img src={media.day} alt={alt} {...size} loading="lazy" className="only-day" />
        <img src={media.night} alt={alt} {...size} loading="lazy" className="only-night" />
      </>
    );
  }
  return <img src={media.src} alt={alt} {...size} {...load} />;
}
