import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { CABINET } from '../data/drawers.js';
import { projectHref } from '../hooks/useProjectRoute.js';
import { WORK } from '../data/work.js';
import Room from '../scenes/Room.jsx';
import Media from './Media.jsx';
import ProjectArt from './ProjectArt.jsx';
import Star from './Star.jsx';

const line = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinejoin: 'round', 'aria-hidden': true };

const ICONS = {
  cat: () => (
    <svg viewBox="0 0 72 60" {...line}>
      <path d="M11 6l14 9h22l14-9v36a11 11 0 0 1-11 11H22a11 11 0 0 1-11-11z" />
      <path className="cat-eyes" d="M23 28h7v8h-7zM42 28h7v8h-7z" fill="currentColor" stroke="none" />
      <path d="M33 43h6M2 34l6 1M2 41l6-1M70 34l-6 1M70 41l-6-1" />
    </svg>
  ),
  star: () => <Star />,
  prompt: () => (
    <svg viewBox="0 0 72 60" {...line}>
      <path d="M4 6h64v48H4zM4 16h64" />
      <path d="M9 11h2M15 11h2M21 11h2M14 26l9 8-9 8" />
      <path className="cursor" d="M30 39h12v4H30z" fill="currentColor" stroke="none" />
    </svg>
  )
};

const spans = (cell) => ({ '--span': cell.span, '--slim': cell.slim });

function Cell({ cell }) {
  const Icon = ICONS[cell.icon];
  const kind = Icon ? 'cell-icon' : `cell-hatch ${cell.hatch === 'stripes' ? 'cell-stripes' : ''}`;
  return <div className={`cell ${kind}`} style={spans(cell)} data-slim={cell.slim} aria-hidden="true">{Icon && <Icon />}</div>;
}

function Drawer({ item, open, onToggle }) {
  return (
    <button type="button" id={`${item.id}-drawer`} className={`cell drawer ${item.big ? 'drawer-big' : ''} ${item.span === 1 ? 'drawer-small' : ''}`} style={spans(item)} aria-expanded={open} aria-controls={`${item.id}-content`} onClick={onToggle}>
      <span className="drawer-face">
        {item.stamp && <span className="drawer-stamp">{item.stamp}</span>}
        <span className="drawer-title">{item.title}</span>
        <span className="drawer-note">({item.note})</span>
        <span className="drawer-handle" />
      </span>
    </button>
  );
}

function Contents({ item, open, onClose }) {
  const project = WORK.find((p) => p.slug === item.project);
  return (
    <div id={`${item.id}-content`} role="region" aria-labelledby={`${item.id}-drawer`} className="tray" data-open={open || undefined} inert={!open}>
      <div className="tray-clip">
        <div className={`tray-box ${item.wide ? 'tray-wide' : ''}`}>
          <div className="tray-bar">
            <p>{item.title} <span className="tag">Open</span></p>
            <button type="button" onClick={onClose}>close <X size={14} aria-hidden="true" /></button>
          </div>
          <div className="tray-body">
            <div className="tray-stage">
              {item.media && <Media media={item.media} play={open} />}
              {item.Art && <div className="tray-art"><ProjectArt Art={item.Art} play={open} /></div>}
              {item.steps && <ol>{item.steps.map(([a, b]) => <li key={a}><strong>{a}</strong> <span>{b}</span></li>)}</ol>}
              {item.lines && <ul>{item.lines.map(([a, b]) => <li key={a}><strong>{a}</strong> <span>{b}</span></li>)}</ul>}
            </div>
            <div className="tray-text">
              <h3>{item.title}</h3>
              <p>{item.text}</p>
              <dl>{item.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
              {project && <a href={projectHref(project.slug)} className="button">See {project.title}</a>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const topOf = (el) => el.getBoundingClientRect().top;
const trayOf = (id) => document.getElementById(`${id}-content`);

export default function About({ light }) {
  const box = useRef(null);
  const wall = useRef(null);
  const paint = useRef(() => {});
  const move = useRef(null);
  const [openId, setOpenId] = useState(null);

  const show = useCallback((id, next) => {
    const drawer = document.getElementById(`${id}-drawer`);
    move.current = { drawer, tray: trayOf(id), opening: Boolean(next), top: topOf(drawer.parentElement), page: window.scrollY };
    setOpenId(next);
  }, []);

  const close = useCallback((id) => {
    const drawer = document.getElementById(`${id}-drawer`);
    if (trayOf(id).contains(document.activeElement)) drawer.focus({ preventScroll: true });
    show(id, null);
  }, [show]);

  // While the trays change height, the page scrolls with them: the drawer you pressed stays where
  // it is when another one closes above it, and the page only moves on to show the open tray.
  useLayoutEffect(() => {
    if (!move.current) return undefined;
    const { drawer, tray, opening, top, page } = move.current;
    move.current = null;
    const row = drawer.parentElement;
    const full = tray.querySelector('.tray-box').offsetHeight;
    const clear = document.querySelector('.nav')?.offsetHeight ?? 0;
    const below = top + drawer.offsetHeight + full + 16 - window.innerHeight;
    let extra = Math.min(0, top - clear - 16);
    if (opening && !extra) extra = Math.max(0, Math.min(below, top - clear - 16));

    let done = 0;
    const follow = () => {
      const open = tray.offsetHeight / full;
      const wanted = topOf(row) + window.scrollY - (top + page) + extra * (opening ? open : 1 - open);
      const before = window.scrollY;
      if (Math.abs(wanted - done) < 1) return;
      window.scrollTo({ top: before + wanted - done, behavior: 'instant' });
      done += window.scrollY - before;
      paint.current();
    };
    // The browser's own scroll anchoring would correct the same movement a second time.
    const root = document.documentElement;
    root.style.overflowAnchor = 'none';
    const ro = new ResizeObserver(follow);
    wall.current.querySelectorAll('.tray').forEach((el) => ro.observe(el));
    const stop = () => {
      ro.disconnect();
      root.style.overflowAnchor = '';
    };
    const timer = setTimeout(stop, 800);
    return () => {
      clearTimeout(timer);
      stop();
    };
  }, [openId]);

  useEffect(() => {
    if (!openId) return undefined;
    const onKey = (e) => {
      if (e.key !== 'Escape' || e.defaultPrevented || document.querySelector('dialog[open]')) return;
      const r = trayOf(openId).getBoundingClientRect();
      if (r.bottom > 0 && r.top < window.innerHeight) close(openId);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [openId, close]);

  // The cat in the cabinet looks at the pointer.
  const look = (e) => {
    const eyes = wall.current.querySelector('.cat-eyes');
    const r = eyes.ownerSVGElement.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    const far = Math.max(80, Math.hypot(dx, dy));
    eyes.style.translate = `${(dx / far) * 4}px ${(dy / far) * 4}px`;
  };

  return (
    <section id="about" ref={box} className="room" aria-labelledby="about-title" onPointerMove={look}>
      <Room box={box} wall={wall} light={light} paint={paint} />
      <div ref={wall} className="cabinet">
        <div className="cabinet-bar"><h2 id="about-title">About</h2><p>Barcelona</p></div>
        <div className="cabinet-bio">
          <p className="bio-big">I study networks and systems, and I build the tools I wish existed.</p>
          <p>At ITB in Barcelona the day goes into Linux servers and networks. The desktop apps come after class. Some projects start as coursework, and others because I wanted the tool to exist.</p>
          <p>I prefer software I can read, run and switch off myself, which is why most of it runs locally.</p>
        </div>
        {CABINET.map((row, i) => (
          <div key={i} className="cabinet-row">
            {row.map((cell, j) => (cell.id
              ? <Drawer key={cell.id} item={cell} open={openId === cell.id} onToggle={() => (openId === cell.id ? close(cell.id) : show(cell.id, cell.id))} />
              : <Cell key={j} cell={cell} />))}
            {row.filter((c) => c.id).map((c) => <Contents key={c.id} item={c} open={openId === c.id} onClose={() => close(c.id)} />)}
          </div>
        ))}
      </div>
    </section>
  );
}
