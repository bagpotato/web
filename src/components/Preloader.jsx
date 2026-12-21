import { useEffect, useState } from 'react';
import Star from './Star.jsx';

const root = document.documentElement;
const SKIP = ['pointerdown', 'keydown', 'wheel'];

// The star draws itself, folds into a line that crosses the screen, and the page opens from that line.
// index.html adds the "intro" class once per session, and never with reduced motion or a #hash.
export default function Preloader() {
  const [playing, setPlaying] = useState(() => root.classList.contains('intro'));

  useEffect(() => {
    if (!playing) {
      root.classList.remove('intro');
      return undefined;
    }
    const skip = () => setPlaying(false);
    // The last curtain ends the opening. The timer is only there in case that event never comes.
    const timer = setTimeout(skip, 1750);
    SKIP.forEach((type) => window.addEventListener(type, skip, { passive: true }));
    return () => {
      clearTimeout(timer);
      SKIP.forEach((type) => window.removeEventListener(type, skip));
    };
  }, [playing]);

  if (!playing) return null;
  return (
    <div className="intro-screen" aria-hidden="true" onAnimationEnd={(e) => e.animationName === 'open-down' && setPlaying(false)}>
      <span className="intro-half" /><span className="intro-half" />
      <Star className="intro-star" armClass="intro-arm" />
      <span className="intro-line" />
    </div>
  );
}
