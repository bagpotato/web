import { useEffect, useRef } from 'react';

const clamp = (v) => Math.min(1, Math.max(0, v));

// Calls draw({ enter, pinned, rect, vh }) while the element is near the screen and the page scrolls.
// enter:  0 when the top edge reaches the bottom of the screen, 1 when the bottom edge leaves at the top.
// pinned: 0 when a sticky child starts to stick, 1 when it lets go.
// The values ease towards the real position, so a wheel notch glides instead of jumping.
export default function useScrollScene(ref, draw, { ease = 0.16 } = {}) {
  const latest = useRef(draw);
  latest.current = draw;

  useEffect(() => {
    const el = ref.current;
    const instant = matchMedia('(prefers-reduced-motion: reduce)');
    let near = false;
    let raf = 0;
    let top = null;

    const frame = () => {
      raf = 0;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const jump = top === null || instant.matches || Math.abs(rect.top - top) > vh * 3;
      top = jump ? rect.top : top + (rect.top - top) * ease;
      if (Math.abs(rect.top - top) < 0.4) top = rect.top;
      const enter = clamp((vh - top) / (vh + rect.height));
      const pinned = clamp(-top / Math.max(1, rect.height - vh));
      latest.current({ enter, pinned, top, rect, vh });
      if (top !== rect.top) request();
    };
    const request = () => {
      if (near && !raf) raf = requestAnimationFrame(frame);
    };

    // Only the last entry counts: after a jump, several arrive together.
    const io = new IntersectionObserver((entries) => {
      near = entries.at(-1).isIntersecting;
      if (near) request();
      else top = null;
    }, { rootMargin: '50% 0px' });
    io.observe(el);
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('scroll', request);
      window.removeEventListener('resize', request);
    };
  }, [ref, ease]);
}
