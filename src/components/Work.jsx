import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { WORK } from '../data/work.js';
import { projectHref } from '../hooks/useProjectRoute.js';
import useScrollScene from '../hooks/useScrollScene.js';
import useNarrow, { useReducedMotion } from '../hooks/useNarrow.js';
import Dots from '../scenes/Dots.jsx';
import Cover from './Cover.jsx';

const COUNT = WORK.length;
const LAST = COUNT - 1;
const RAD = Math.PI / 180;
const FOV = 1100; // px between the eye and the front card
const SIDE = 36; // degrees between the front card and its neighbours at rest

// Two gaps are longer than the rest: in them the ring opens and shows itself from above.
const WIDE = [3, 8];
const GAPS = Array.from({ length: LAST }, (_, i) => (WIDE.includes(i) ? 2.4 : 1));
const LENGTH = GAPS.reduce((a, b) => a + b);
// Where each project stops along the scroll, from 0 to 1.
const STOPS = GAPS.reduce((list, gap) => [...list, list.at(-1) + gap / LENGTH], [0]);

// Hatched cells of the wall, counted in columns and rows from its centre.
const CELLS = [[-5, -2], [-4, 1], [-3, -3], [-2, 2], [-1, -3], [1, 3], [2, -2], [3, 2], [4, -1], [5, 1], [-6, 3], [6, -3], [7, 2], [-7, 0]];

const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const smooth = (v) => { const t = clamp(v); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;

// Scroll to ring: it rests on every stop, turns between two of them and opens in the wide gaps.
function pose(pinned) {
  let i = 0;
  while (i < LAST - 1 && pinned >= STOPS[i + 1]) i++;
  const f = clamp((pinned - STOPS[i]) / (STOPS[i + 1] - STOPS[i]));
  const wide = WIDE.includes(i);
  const turned = wide ? smooth((f - 0.12) / 0.76) : smooth((f - 0.18) / 0.64);
  return {
    position: i + 0.08 * f + 0.92 * turned,
    swing: wide ? 0 : Math.sin(Math.PI * turned) * (i % 2 ? -1 : 1),
    open: wide ? smooth((f - 0.06) / 0.34) * smooth((0.94 - f) / 0.34) : 0
  };
}

// Degrees around the ring for a card `d` places away from the front. At rest the front card gets
// more room than the others; `open` shares the ring out evenly.
const HALF = COUNT / 2;
const BEND = (180 - HALF * SIDE) / (HALF * SIDE - 180 * HALF);
const angleOf = (d, open) => mix((SIDE * (1 + BEND) * d) / (1 + BEND * Math.abs(d)), (d * 360) / COUNT, open);

export default function Work({ light }) {
  const box = useRef(null);
  const cards = useRef([]);
  const potato = useRef(null);
  const progress = useRef(0);
  const scene = useRef({ width: 0, vw: 0, position: 0, lean: 0, last: null });
  const [index, setIndex] = useState(0);
  const [near, setNear] = useState(false);
  const narrow = useNarrow();
  const flat = useReducedMotion();

  const draw = (view) => {
    const s = scene.current;
    s.last = view;
    if (flat || !s.width) return;
    const { pinned, top, vh, rect } = view;
    const { width: w, vw } = s;
    const { position, swing, open: opened } = pose(pinned);

    // It comes in from above and tipped over, and leaves the same way.
    const arrive = smooth(top / vh);
    const leave = smooth((vh - top - rect.height) / vh);
    const away = Math.max(arrive, leave);
    const open = Math.max(opened, away);

    // A little weight: the ring leans into the turn and settles when it stops.
    const moved = position - s.position;
    s.lean = Math.abs(moved) > 0.5 ? 0 : clamp(moved * 34, -5, 5);
    s.position = position;

    const rest = Math.min(w * 1.62, vw * 0.5 + w * 0.12) / Math.sin(SIDE * RAD);
    const radius = mix(rest, w * 2.65, open);
    const back = radius + w * (0.55 * Math.abs(swing) + 1.5 * open + 1.2 * away) + open * (narrow ? w * 1.6 : Math.max(0, 900 - vh) * 1.3);
    const tip = -(30 * open + 7 * swing);
    const y = w * (0.1 * swing - 0.3 * open + 0.6 * arrive - 0.1 * leave);
    const sin = Math.sin(tip * RAD);
    const cos = Math.cos(tip * RAD);

    cards.current.forEach((el, i) => {
      const d = ((i - position + HALF + COUNT) % COUNT) - HALF;
      const a = angleOf(d, open);
      const depth = Math.cos(a * RAD);
      const x = Math.sin(a * RAD);
      // Which face of the card we see: its normal against the line to the eye.
      const facing = -x * x * radius - depth * sin * (depth * sin * radius - y) + depth * cos * (FOV + back - depth * cos * radius);
      const seen = Math.max(1 - smooth((Math.abs(a) - 78) / 20), smooth(open * 2.5));
      el.style.transform = `perspective(${FOV}px) translate3d(0, ${y.toFixed(1)}px, ${(-back).toFixed(1)}px) rotateZ(${s.lean.toFixed(2)}deg) rotateX(${tip.toFixed(2)}deg) rotateY(${a.toFixed(2)}deg) translateZ(${radius.toFixed(1)}px)`;
      el.style.opacity = seen.toFixed(2);
      el.style.pointerEvents = seen < 0.5 ? 'none' : '';
      // The potato sits at 10, in the middle of the ring.
      el.style.zIndex = 10 + Math.round(depth * 9) + (depth > 0 ? 1 : -1);
      el.toggleAttribute('data-back', facing < 0);
    });

    // The potato swings the other way, so it always shows next to the front card; on a phone it rises above it.
    const drift = Math.cos(position * Math.PI) * (1 - open);
    potato.current.style.transform = `translate3d(${(narrow ? (1 - open) * w * 0.3 + drift * w * 0.12 : drift * w * 0.3).toFixed(1)}px, ${(y * 0.6 - (1 - open) * w * (narrow ? 0.66 : 0.12)).toFixed(1)}px, 0)`;
    // Two numbers in one uniform: how open the ring is, and the scroll after the decimal point.
    progress.current = Math.round(open * 200) + clamp(pinned * 0.8 + arrive * -0.1 + 0.1 + leave * 0.09);
    setIndex(Math.round(position));
  };
  useScrollScene(box, draw, { ease: 0.12 });

  // Sizes are read here, once per resize, and never while scrolling.
  const drawNow = useRef(draw);
  drawNow.current = draw;
  useEffect(() => {
    if (flat) {
      cards.current.forEach((el) => el.removeAttribute('style'));
      return undefined;
    }
    const measure = () => {
      scene.current.width = cards.current[0].offsetWidth;
      scene.current.vw = box.current.clientWidth;
      if (scene.current.last) drawNow.current(scene.current.last);
    };
    const ro = new ResizeObserver(measure);
    ro.observe(box.current);
    ro.observe(cards.current[0]);
    return () => ro.disconnect();
  }, [flat]);

  useEffect(() => {
    const io = new IntersectionObserver((entries) => setNear(entries.at(-1).isIntersecting));
    io.observe(box.current);
    return () => io.disconnect();
  }, []);

  const goTo = (i, behavior = 'smooth') => {
    const to = clamp(i, 0, LAST);
    if (flat) {
      cards.current[to].scrollIntoView({ behavior: 'instant', block: 'nearest', inline: 'center' });
      return;
    }
    const el = box.current;
    const start = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: start + STOPS[to] * (el.offsetHeight - window.innerHeight), behavior });
  };

  // The strip shows several cards at once, so its arrows move it by one card and its count follows the scroll.
  const step = (by) => {
    if (flat) cards.current[0].parentElement.scrollBy({ left: by * (cards.current[1].offsetLeft - cards.current[0].offsetLeft), behavior: 'instant' });
    else goTo(index + by);
  };
  const onStrip = (e) => {
    const { scrollLeft, scrollWidth, clientWidth } = e.currentTarget;
    setIndex(Math.round((scrollLeft / (scrollWidth - clientWidth)) * LAST));
  };

  const onKeyDown = (e) => {
    const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!by || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    const from = cards.current.findIndex((el) => el.contains(e.target));
    if (from < 0) step(by);
    else cards.current[clamp(from + by, 0, LAST)].firstElementChild.focus({ preventScroll: true });
  };
  const current = WORK[index];

  return (
    <section id="work" ref={box} className={flat ? 'work work-flat' : 'work'} style={{ '--length': LENGTH }} aria-labelledby="work-title" onKeyDown={onKeyDown}>
      <div className="work-stage">
        <div className="work-wall" aria-hidden="true">{CELLS.map(([c, r]) => <i key={`${c} ${r}`} style={{ '--c': c, '--r': r }} />)}</div>
        <h2 id="work-title" className="work-title">Work</h2>
        <div ref={potato} className="potato"><Dots scene="potato" progress={progress} cell={narrow ? 2 : 3} light={light} /></div>
        <ul className="drum" onScroll={flat ? onStrip : undefined}>
          {WORK.map((p, i) => (
            <li key={p.slug} ref={(el) => { cards.current[i] = el; }}>
              {/* A click also focuses the card, but only the keyboard or a closed project should turn the ring. */}
              <a href={projectHref(p.slug)} className="card" data-slug={p.slug} onFocus={(e) => { if (!e.target.matches(':active')) goTo(i, 'instant'); }}>
                <span className="card-cover"><Cover project={p} card play={near && Math.abs(i - index) <= 1} /></span>
                <span className="card-name">{p.title}</span>
                <span className="card-group">{p.group}</span>
                <span className="card-text">{p.text}</span>
              </a>
            </li>
          ))}
        </ul>
        <div className="work-foot">
          <button type="button" className="round work-prev" onClick={() => step(-1)} aria-disabled={index === 0} aria-label="Previous project"><ArrowLeft size={20} strokeWidth={1.5} aria-hidden="true" /></button>
          <button type="button" className="round work-next" onClick={() => step(1)} aria-disabled={index === LAST} aria-label="Next project"><ArrowRight size={20} strokeWidth={1.5} aria-hidden="true" /></button>
          <div className="work-count" aria-hidden="true">
            <span>{index + 1} / {COUNT}</span>
            <span className="work-ruler">{WORK.map((p, i) => <i key={p.slug} data-on={i === index || undefined} />)}</span>
          </div>
          {!flat && <p key={current.slug} className="work-text" aria-hidden="true">{current.text}</p>}
        </div>
      </div>
    </section>
  );
}
