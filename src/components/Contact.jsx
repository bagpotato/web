import { useEffect, useRef, useState } from 'react';
import { Mail } from 'lucide-react';
import { LINKS } from '../data/links.js';
import useScrollScene from '../hooks/useScrollScene.js';
import useNarrow, { useReducedMotion } from '../hooks/useNarrow.js';
import Bars from '../scenes/Bars.jsx';
import Dots from '../scenes/Dots.jsx';
import { GitHubIcon, LinkedInIcon } from './BrandIcons.jsx';

const external = { target: '_blank', rel: 'noopener noreferrer' };
const [user, domain] = LINKS.mail.split('@');

// For browsers that refuse the clipboard permission: copies from a hidden field, the old way.
const copyByHand = (text) => {
  const back = document.activeElement;
  const field = Object.assign(document.createElement('textarea'), { value: text, readOnly: true });
  field.style.cssText = 'position: fixed; top: 0; opacity: 0';
  document.body.append(field);
  field.select();
  const done = document.execCommand('copy');
  field.remove();
  back?.focus({ preventScroll: true });
  return done;
};

function CopyAddress() {
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!note) return undefined;
    const id = setTimeout(() => setNote(''), 4000);
    return () => clearTimeout(id);
  }, [note]);

  const copy = async () => {
    let done = true;
    try {
      await navigator.clipboard.writeText(LINKS.mail);
    } catch {
      done = copyByHand(LINKS.mail);
    }
    setNote(done ? 'Copied' : 'Could not copy');
  };

  return (
    <p className="contact-copy">
      <span role="status">{note}</span>
      <button type="button" className="button" onClick={copy}>Copy address</button>
    </p>
  );
}

export default function Contact({ light }) {
  const box = useRef(null);
  const still = useReducedMotion();
  const progress = useRef(0);
  const narrow = useNarrow();
  // The cat looks over the bars when the section arrives and is all the way up just before the page ends.
  useScrollScene(box, ({ top, rect, vh }) => {
    const left = (top + rect.height - vh) / vh;
    const p = 1 - (left - (narrow ? 0.02 : 0.1)) / (narrow ? 0.6 : 1.1);
    progress.current = still ? 1 : 1 - (1 - Math.min(1, Math.max(0, p))) ** 2;
  });

  return (
    <footer id="contact" ref={box} className="contact">
      <div className="contact-stage">
        <Dots scene="monitor" progress={progress} cell={2} light={light} look className="monitor" />
        <Bars light={light} />
        <div className="contact-call">
          <h2>Write to me</h2>
          <p>About one of these projects, or one of yours.</p>
        </div>
        <div className="contact-mail">
          <a href={`mailto:${LINKS.mail}`} className="mail">{user}<wbr />@{domain}</a>
          <CopyAddress />
        </div>
        <div className="contact-where">
          <h3>Where</h3>
          <p>Barcelona</p>
          <p>Second year of SMX at ITB</p>
          <div className="contact-icons">
            <a href={`mailto:${LINKS.mail}`} className="round" aria-label="Email"><Mail size={18} strokeWidth={1.5} aria-hidden="true" /></a>
            <a href={LINKS.github} {...external} className="round" aria-label="GitHub"><GitHubIcon /></a>
            <a href={LINKS.linkedin} {...external} className="round" aria-label="LinkedIn"><LinkedInIcon /></a>
          </div>
        </div>
        <div className="contact-links">
          <h3>Links</h3>
          <ul>
            <li><a href={LINKS.github} {...external}>github.com/bagpotato</a></li>
            <li><a href={LINKS.linkedin} {...external}>LinkedIn</a></li>
            <li><a href="https://coneix-cat.netlify.app/" {...external}>Map of Catalonia</a></li>
            <li><a href="https://starlight-browser.netlify.app/demo.html" {...external}>Starlight demo</a></li>
          </ul>
        </div>
        <p className="legal legal-name">© 2026 Juan David Morales Mendoza</p>
        <p className="legal legal-type">Set in Big Shoulders, Bodoni Moda and Martian Mono</p>
      </div>
    </footer>
  );
}
