import { useEffect, useRef } from 'react';
import { useMotion } from '../hooks/useMotion.jsx';

// A silent loop that only downloads and plays while it is on screen and `play` is on.
function Clip({ media, play }) {
  const ref = useRef(null);
  const { paused } = useMotion();

  useEffect(() => {
    const el = ref.current;
    if (paused || !play) {
      el.pause();
      return undefined;
    }
    const io = new IntersectionObserver((entries) => {
      if (entries.at(-1).isIntersecting) el.play().catch(() => {});
      else el.pause();
    }, { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, [paused, play]);

  return <video ref={ref} src={media.src} poster={media.still} width={media.width} height={media.height} aria-label={media.alt} preload="none" muted loop playsInline />;
}

export default function Media({ media, play = true }) {
  const { paused } = useMotion();
  const { type, width, height, alt } = media;
  const rest = { width, height, alt, loading: 'lazy', decoding: 'async' };

  if (type === 'video') return <Clip media={media} play={play} />;
  if (type === 'animated') return <img src={paused || !play ? media.still : media.src} {...rest} />;
  if (type === 'themed') {
    // Both are in the page and CSS shows one; lazy loading keeps the hidden one from downloading.
    return (
      <>
        <img src={media.night} {...rest} className="only-dark" />
        <img src={media.day} {...rest} className="only-light" />
      </>
    );
  }
  return <img src={media.src} {...rest} />;
}
