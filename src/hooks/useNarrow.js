import { useSyncExternalStore } from 'react';

const make = (query) => {
  const media = matchMedia(query);
  const subscribe = (cb) => {
    media.addEventListener('change', cb);
    return () => media.removeEventListener('change', cb);
  };
  return () => useSyncExternalStore(subscribe, () => media.matches);
};

export default make('(max-width: 47.99rem)');
export const useReducedMotion = make('(prefers-reduced-motion: reduce)');
