import { useEffect, useState } from 'react';

const KEY = 'theme';
const root = document.documentElement;

// Called before React renders again, because the drawings read their colours as soon as they do.
const apply = (light) => {
  root.dataset.theme = light ? 'light' : 'dark';
  document.querySelector('meta[name="theme-color"]').content = light ? '#eeeeee' : '#000000';
};

// Dark unless the visitor picks light. index.html sets data-theme before the first paint.
export default function useTheme() {
  const [light, setLight] = useState(() => root.dataset.theme === 'light');

  useEffect(() => {
    const fromOtherTab = (e) => {
      if (e.key !== KEY) return;
      apply(e.newValue === 'light');
      setLight(e.newValue === 'light');
    };
    window.addEventListener('storage', fromOtherTab);
    return () => window.removeEventListener('storage', fromOtherTab);
  }, []);

  const toggle = () => {
    const next = !light;
    apply(next);
    try {
      if (next) localStorage.setItem(KEY, 'light');
      else localStorage.removeItem(KEY);
    } catch { /* storage is blocked: the choice lasts for this visit */ }
    setLight(next);
  };

  return [light, toggle];
}
