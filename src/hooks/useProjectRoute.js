import { useCallback, useEffect, useRef, useState } from 'react';

const PREFIX = '#project/';
export const readSlug = () => (window.location.hash.startsWith(PREFIX) ? window.location.hash.slice(PREFIX.length) : null);

// The project the page was opened with, if any.
export const landedOn = readSlug();

export const projectHref = (slug) => `${PREFIX}${slug}`;

// The open project lives in the address. The slug stays until close() is called, even if the address
// changes first (the Back button), so the dialog has time to leave.
export default function useProjectRoute() {
  const [slug, setSlug] = useState(readSlug);
  const current = useRef(slug);
  const openedInPage = useRef(false);

  useEffect(() => {
    const sync = () => {
      const next = readSlug();
      if (!next) return;
      if (!current.current) openedInPage.current = true;
      current.current = next;
      setSlug(next);
    };
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);

  const close = useCallback(() => {
    const done = () => {
      current.current = null;
      setSlug(null);
    };
    if (!readSlug()) {
      done();
    } else if (openedInPage.current) {
      // Going back also restores an older scroll position: stay where we are.
      const top = window.scrollY;
      window.addEventListener('hashchange', () => {
        window.scrollTo({ top, behavior: 'instant' });
        done();
      }, { once: true });
      window.history.back();
    } else {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
      done();
    }
  }, []);

  return [slug, close];
}
