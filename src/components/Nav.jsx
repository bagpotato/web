import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { useMotion } from '../hooks/useMotion.jsx';
import useCurrentSection from '../hooks/useCurrentSection.js';
import { LINKS } from '../data/links.js';
import { QR } from '../data/qr.js';
import { GitHubIcon, LinkedInIcon } from './BrandIcons.jsx';
import Star from './Star.jsx';

const SECTIONS = [['Work', 'work'], ['About', 'about'], ['Questions', 'questions'], ['Contact', 'contact']];
const MORE = [['Networks & code', 'way'], ['Screens', 'screens']];
const IDS = ['about', 'work', 'way', 'screens', 'questions', 'contact'];
const WORDS = ['Self-hosted', 'Open source', 'Rust', 'Linux', 'Pixel cats', 'No cloud', 'Networks', 'TypeScript'];
const ROLES = ['Desktop apps', 'Networks', 'Local AI', 'Terminal toys'];
const external = { target: '_blank', rel: 'noopener noreferrer' };

const HalfCircle = () => <svg viewBox="0 0 24 24" className="half" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="1.75" /><path d="M12 2a10 10 0 0 1 0 20z" fill="currentColor" /></svg>;
const Burger = () => <span className="burger" aria-hidden="true"><i /><i /></span>;

// Counts up every few seconds and holds while still.
function useTick(ms, still) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (still) return undefined;
    const timer = setInterval(() => setTick((t) => t + 1), ms);
    return () => clearInterval(timer);
  }, [ms, still]);
  return tick;
}

// Five lines with four on show: every tick moves the list up one line and types the new word.
function Words({ still }) {
  const tick = useTick(3000, still);
  return (
    <div className="nav-words" aria-hidden="true">
      <div><ul key={tick} className={tick && !still ? 'moving' : ''}>{[0, 1, 2, 3, 4].map((i) => <li key={i}>{WORDS[(tick + i) % WORDS.length]}</li>)}</ul></div>
    </div>
  );
}

function Roles({ still }) {
  const tick = useTick(4500, still);
  return (
    <div className="nav-roles" aria-hidden="true">
      <p key={tick} className={tick && !still ? 'moving' : ''}><span>{ROLES[(tick + ROLES.length - 1) % ROLES.length]}</span><span>{ROLES[tick % ROLES.length]}</span></p>
    </div>
  );
}

export default function Nav({ light, toggleTheme }) {
  const { paused, toggle } = useMotion();
  const current = useCurrentSection(IDS);
  const [hidden, setHidden] = useState(false);
  const menu = useRef(null);

  // Out of the way while reading down, back on the first scroll up.
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 6) return;
      setHidden(y > last && y > 160);
      last = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const themeLabel = light ? 'Switch to dark theme' : 'Switch to light theme';
  const motionLabel = paused ? 'Play animations' : 'Pause animations';
  const motionIcon = paused ? <Play size={18} fill="currentColor" strokeWidth={0} aria-hidden="true" /> : <Pause size={18} fill="currentColor" strokeWidth={0} aria-hidden="true" />;
  const closeMenu = () => menu.current.close();
  // Jump while the menu still covers the page, so it lifts off the chosen section.
  const goTo = (id) => {
    document.getElementById(id).scrollIntoView({ behavior: 'instant' });
    closeMenu();
  };
  const menuLink = ([label, id], i) => <li key={id} style={{ '--i': i }}><a href={`#${id}`} onClick={() => goTo(id)} aria-current={current === id ? 'location' : undefined}><span>{label}</span><Star /></a></li>;

  return (
    <>
      <header className={`nav ${hidden ? 'nav-hidden' : ''}`}>
        <a href="#top" className="nav-logo" aria-label="Back to the top"><Star /></a>

        <Words still={paused || hidden} />

        <nav className="nav-links" aria-label="Sections">
          {SECTIONS.map(([label, id]) => <a key={id} href={`#${id}`} aria-current={current === id ? 'location' : undefined}>{label}</a>)}
        </nav>

        <div className="nav-stack">
          <a href={LINKS.github} {...external} aria-label="GitHub"><GitHubIcon /></a>
          <a href={LINKS.linkedin} {...external} aria-label="LinkedIn"><LinkedInIcon /></a>
        </div>
        <button type="button" onClick={toggleTheme} className="nav-tool" aria-label={themeLabel} title={themeLabel}><HalfCircle /></button>
        <button type="button" onClick={toggle} className="nav-tool" aria-label={motionLabel} title={motionLabel}>{motionIcon}</button>

        <div className="nav-lines">
          <p>Software from Barcelona</p>
          <p>SMX student at ITB <a href={`mailto:${LINKS.mail}`}>Write to me</a></p>
        </div>

        {/* 29 modules plus a quiet zone of 4 on each side, at exactly 2 px each. */}
        <div className="nav-qr"><svg viewBox="0 0 37 37" role="img" aria-label="QR code for github.com/bagpotato" shapeRendering="crispEdges"><path d={QR} /></svg></div>
        <Roles still={paused || hidden} />

        <button type="button" className="nav-menu" onClick={() => menu.current.showModal()} aria-label="Open the menu"><Burger /></button>
      </header>

      <dialog ref={menu} className="menu" aria-label="Menu">
        <div className="menu-bar">
          <span><Star /></span>
          <p>Juan David Morales</p>
          <button type="button" onClick={closeMenu} aria-label="Close the menu"><Burger /></button>
        </div>
        <nav aria-label="Sections">
          <ul>{SECTIONS.map(menuLink)}</ul>
          <ul>{MORE.map(menuLink)}</ul>
        </nav>
        <div className="menu-foot">
          <p>Software from Barcelona</p>
          <p>SMX student at ITB. <a href={`mailto:${LINKS.mail}`}>Write to me</a></p>
          <div className="menu-actions">
            <a href={LINKS.github} {...external} aria-label="GitHub"><GitHubIcon /></a>
            <a href={LINKS.linkedin} {...external} aria-label="LinkedIn"><LinkedInIcon /></a>
            <button type="button" onClick={toggle} aria-label={motionLabel}>{motionIcon}</button>
            <button type="button" onClick={toggleTheme} aria-label={themeLabel}><HalfCircle /> Theme</button>
          </div>
        </div>
      </dialog>
    </>
  );
}
