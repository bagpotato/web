import { useEffect, useState } from 'react';

// The last section whose top has gone past the middle of the screen. Its nav link gets aria-current.
export default function useCurrentSection(ids) {
  const [current, setCurrent] = useState(null);

  useEffect(() => {
    const sections = ids.map((id) => document.getElementById(id));
    // The tall top margin makes a section count once it is above the middle, even after a jump that skips it.
    const observer = new IntersectionObserver(() => {
      const middle = window.innerHeight / 2;
      setCurrent(sections.findLast((el) => el.getBoundingClientRect().top <= middle)?.id ?? null);
    }, { rootMargin: '99999px 0px -50% 0px' });
    sections.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [ids]);

  return current;
}
