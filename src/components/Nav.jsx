import { Moon, Pause, Play, Sun } from 'lucide-react';
import { useMotion } from '../hooks/useMotion.jsx';
import useCurrentSection from '../hooks/useCurrentSection.js';

const LINKS = [['Projects', 'projects'], ['About', 'about'], ['Contact', 'contact']];
const IDS = LINKS.map(([, id]) => id);

export default function Nav({ dark, toggleTheme }) {
  const { paused, toggle } = useMotion();
  const current = useCurrentSection(IDS);

  return (
    <header className="nav">
      <div className="wrap flex min-h-16 items-center gap-1">
        <a href="#top" className="wide mr-auto hidden min-h-11 items-center text-lg font-bold sm:inline-flex">bagpotato</a>
        <nav aria-label="Sections" className="-ml-2 mr-auto sm:ml-0 sm:mr-3">
          <ul className="flex">
            {LINKS.map(([label, id]) => <li key={id}><a href={`#${id}`} aria-current={current === id ? 'true' : undefined} className="nav-link">{label}</a></li>)}
          </ul>
        </nav>
        <button type="button" onClick={toggle} className="icon-button" aria-label={paused ? 'Play animations' : 'Pause animations'} title={paused ? 'Play animations' : 'Pause animations'}>
          {paused ? <Play size={18} aria-hidden="true" /> : <Pause size={18} aria-hidden="true" />}
        </button>
        <button type="button" onClick={toggleTheme} className="icon-button" aria-label={dark ? 'Switch to day' : 'Switch to night'} title={dark ? 'Switch to day' : 'Switch to night'}>
          {dark ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
        </button>
      </div>
    </header>
  );
}
