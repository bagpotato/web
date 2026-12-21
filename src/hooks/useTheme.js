import { useEffect, useState } from 'react';

const KEY = 'color-scheme';
const system = matchMedia('(prefers-color-scheme: dark)');
const meta = () => document.querySelector('meta[name="color-scheme"]');
const isDark = () => (meta().content === 'light dark' ? system.matches : meta().content === 'dark');

// The <meta name="color-scheme"> tag is the source of truth (index.html sets it before paint,
// index.css reads it). Only a choice that differs from the system is stored.
export default function useTheme() {
  const [dark, setDark] = useState(isDark);

  useEffect(() => {
    const sync = () => setDark(isDark());
    const fromOtherTab = (e) => {
      if (e.key !== KEY) return;
      meta().content = e.newValue ?? 'light dark';
      sync();
    };
    system.addEventListener('change', sync);
    window.addEventListener('storage', fromOtherTab);
    return () => {
      system.removeEventListener('change', sync);
      window.removeEventListener('storage', fromOtherTab);
    };
  }, []);

  // The phone's status bar follows the sky, also when the visitor picks a theme by hand.
  useEffect(() => {
    document.querySelectorAll('meta[name="theme-color"]').forEach((m) => { m.content = dark ? '#070c26' : '#8cc0ef'; });
  }, [dark]);

  const toggle = () => {
    const target = isDark() ? 'light' : 'dark';
    const override = (target === 'dark') !== system.matches;
    meta().content = override ? target : 'light dark';
    try {
      if (override) localStorage.setItem(KEY, target);
      else localStorage.removeItem(KEY);
    } catch { /* storage is blocked: the choice lasts for this visit */ }
    setDark(isDark());
  };

  return [dark, toggle];
}
