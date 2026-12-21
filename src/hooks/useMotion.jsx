import { createContext, useContext, useEffect, useState } from 'react';

const Motion = createContext({ paused: false, toggle: () => {} });
export const useMotion = () => useContext(Motion);

// One switch for everything that moves by itself: the drawings, the videos and the cat.
// It starts paused for people who ask their system for less motion, and they can still turn it on.
export function MotionProvider({ children }) {
  const [paused, setPaused] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);

  useEffect(() => {
    document.documentElement.toggleAttribute('data-paused', paused);
  }, [paused]);

  return <Motion value={{ paused, toggle: () => setPaused((p) => !p) }}>{children}</Motion>;
}
