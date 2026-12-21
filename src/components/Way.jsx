import { useEffect, useRef } from 'react';
import { WORK } from '../data/work.js';
import useScrollScene from '../hooks/useScrollScene.js';
import { useReducedMotion } from '../hooks/useNarrow.js';
import Cover from './Cover.jsx';

// Everything here is one drawing: a floor that folds up into the screen. `t` counts screens scrolled
// since the section stuck. The fold starts at the bottom edge and climbs; above it the floor leans
// away towards the vanishing point, where Milu sits, and below it the floor is flat to the screen.
const LENGTH = 2.5;
const WORDS_IN = 0.3;
const STAND = 1.25;
const FAR = 0.055;
// How many pixels the last word hangs over the next section, which leaves that much room above its text.
const OVER = 22;

const FLIGHT = 0.95;
const FIRST = -0.5;
const EVERY = 0.13;
// Where each project flies to, in turns clockwise from the right. The last ones go up, clear of the words.
const TURNS = [0.05, 0.44, 0.92, 0.18, 0.6, 0.34, 0.8, 0.53, 0.97, 0.7, 0.56, 0.9, 0.64, 0.84];
const PROJECTS = WORK.map((p, i) => {
  const turn = TURNS[i % TURNS.length] * Math.PI * 2;
  const media = p.media && { type: 'image', src: p.media.still ?? p.media.src, width: p.media.width, height: p.media.height, alt: '' };
  return {
    slug: p.slug,
    title: p.title,
    cover: p.media?.type === 'themed' ? p : { ...p, media },
    ratio: p.media ? Math.min(2.1, Math.max(1.4, p.media.width / p.media.height)) : 1.5,
    x: Math.cos(turn),
    y: Math.sin(turn),
    spin: (i % 2 ? 1 : -1) * (14 + (i * 7) % 12),
    start: FIRST + i * EVERY
  };
});

const clamp = (v) => Math.min(1, Math.max(0, v));
const smooth = (v) => v * v * (3 - 2 * v);
const mix = (a, b, v) => a + (b - a) * v;

function scene(t, { h, words, over }) {
  const stand = clamp((t - STAND) / (LENGTH - STAND));
  const low = Math.atan(1 / 0.53);
  const high = Math.atan(1 / 0.86);
  // Lifting the floor pushes the vanishing point up and out of the screen.
  const lean = Math.max(0.002, mix(low, high, smooth(clamp((t - 0.2) / (STAND - 0.2)))) * (1 - stand ** 3));
  const fold = Math.round(h * (1 - 0.94 * smooth(stand)));
  const eye = fold - h / Math.tan(lean);
  const depth = h / Math.sin(lean);
  // How far below the fold the words end. They slide in fast, slow down and wait for the fold.
  const span = STAND - WORDS_IN;
  const x = (t - WORDS_IN) / span;
  const slide = x < 0 ? 2 * x : x < 1 ? x * (2 - x) : 1;
  const foot = words * (1 - slide) + h + over * smooth(stand) - fold;
  return { fold, eye, depth, lean, foot };
}

function drawTunnel(ctx, { w, h, cell, dpr, line, crease, bg }, { fold, eye, depth, foot }) {
  const cx = w / 2;
  const roof = 2 * eye - fold;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  ctx.lineWidth = 1;

  // Lines that run away from you: floor, ceiling and both walls.
  let ink = line;
  if (eye > -h) {
    ink = ctx.createRadialGradient(cx, eye, h * 0.08, cx, eye, h * 0.6);
    ink.addColorStop(0, bg);
    ink.addColorStop(1, line);
  }
  ctx.strokeStyle = ink;
  ctx.beginPath();
  const run = (x, y) => {
    ctx.moveTo(cx + (x - cx) * FAR, eye + (y - eye) * FAR);
    ctx.lineTo(cx + (x - cx) * 1.2, eye + (y - eye) * 1.2);
  };
  const cols = Math.round(w / cell);
  for (let i = 0; i <= cols; i++) {
    const x = Math.round((i * w) / cols) + (i === cols ? -0.5 : 0.5);
    ctx.moveTo(x, h);
    ctx.lineTo(x, fold);
    ctx.lineTo(cx + (x - cx) * FAR, eye + (fold - eye) * FAR);
    if (roof > -h) run(x, roof);
  }
  const rows = Math.round(h / cell);
  for (let i = 1; i < rows; i++) {
    const y = mix(fold, roof, i / rows);
    run(0, y);
    run(w, y);
  }
  ctx.stroke();

  // Lines across: printed on the same floor as the words, so they travel together.
  ctx.strokeStyle = line;
  const first = ((foot % cell) + cell) % cell;
  ctx.beginPath();
  for (let y = fold + first; y < h; y += cell) {
    ctx.moveTo(0, Math.round(y) + 0.5);
    ctx.lineTo(w, Math.round(y) + 0.5);
  }
  ctx.stroke();
  for (let d = cell - first; ; d += cell) {
    const s = 1 / (1 + d / depth);
    const top = eye + (roof - eye) * s;
    if (s < 0.26 || (eye < 0 && eye + (fold - eye) * s < 0)) break;
    ctx.globalAlpha = clamp((s - 0.26) / 0.4);
    ctx.strokeRect(cx - (w / 2) * s, top, w * s, (fold - eye) * 2 * s);
  }
  ctx.globalAlpha = 1;
  if (fold < h) {
    ctx.strokeStyle = crease;
    ctx.beginPath();
    ctx.moveTo(0, fold + 0.5);
    ctx.lineTo(w, fold + 0.5);
    ctx.stroke();
  }
}

const Words = () => <p><span>Networks</span><span>&amp;</span><span>Code</span></p>;

const arc = (from, to, r) => {
  const at = (turn) => `${(Math.sin(turn * Math.PI * 2) * r).toFixed(2)} ${(-Math.cos(turn * Math.PI * 2) * r).toFixed(2)}`;
  return `M${at(from)}A${r} ${r} 0 0 1 ${at(to)}`;
};

// One segment per project, lit when Milu has thrown it.
function Dial({ ref }) {
  const n = PROJECTS.length;
  return (
    <div ref={ref} className="dial">
      <svg viewBox="-120 -120 240 240">
        <circle r="118" className="dial-disc" />
        <g className="dial-spin"><circle r="113" pathLength="360" className="dial-ticks" /></g>
        <g className="dial-text">
          <path id="dial-path" d="M0-98A98 98 0 1 1-.01-98" />
          <text><textPath href="#dial-path" textLength="606">Milu throws {n} projects / 23 frames of 20 × 20 pixels / drawn in Rust / </textPath></text>
        </g>
        <circle r="90" />
        <g className="dial-count">{PROJECTS.map((p, i) => <path key={p.slug} d={arc((i + 0.1) / n, (i + 0.9) / n, 83)} />)}</g>
        <circle r="76" />
        <path d="M-60 40H60" />
      </svg>
      <span className="thrower"><i /></span>
      <p><b>00</b> / {n}</p>
    </div>
  );
}

export default function Way() {
  const box = useRef(null);
  const stage = useRef(null);
  const canvas = useRef(null);
  const cards = useRef([]);
  const dial = useRef(null);
  const panes = useRef([]);
  const size = useRef(null);
  const now = useRef(null);
  const calm = useReducedMotion();

  const measure = () => {
    const el = canvas.current;
    const w = stage.current.clientWidth;
    const h = stage.current.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const css = getComputedStyle(el);
    el.width = Math.round(w * dpr);
    el.height = Math.round(h * dpr);
    size.current = {
      w, h, dpr,
      cell: w / (w < 768 ? 8 : 16),
      words: panes.current[0].firstElementChild.offsetHeight,
      over: OVER,
      line: css.color, crease: css.borderTopColor, bg: css.backgroundColor,
      thrown: -1, pose: ''
    };
  };

  const paint = (t) => {
    now.current = t;
    if (!size.current) measure();
    const view = size.current;
    const { w, h } = view;
    const s = scene(t, view);
    drawTunnel(canvas.current.getContext('2d'), view, s);

    const [tilted, flat] = panes.current;
    tilted.style.transform = `translate3d(0, ${s.fold}px, 0) perspective(${h}px) rotateX(${s.lean}rad)`;
    flat.style.transform = `translate3d(0, ${s.fold}px, 0)`;
    for (const pane of panes.current) pane.firstElementChild.style.transform = `translate3d(0, ${s.foot}px, 0)`;

    const eye = Math.max(s.eye, -h * 0.6);
    const shrink = 1 - 0.35 * smooth(clamp((t - 0.2) / (STAND - 0.2)));
    dial.current.style.transform = `translate3d(-50%, -50%, 0) translateY(${eye}px) scale(${shrink})`;

    cards.current.forEach((card, i) => {
      const p = PROJECTS[i];
      const f = (t - p.start) / FLIGHT;
      card.style.visibility = f > 0.05 && f < 1 ? 'visible' : 'hidden';
      if (f <= 0.05 || f >= 1) return;
      const near = 1 / (12 * (1 - f) ** 2.6 + 0.46);
      const x = p.x * w * 0.6 * near;
      const y = eye + (h / 2 - eye + p.y * h * 0.62) * near;
      const tumble = (1 - f) ** 1.4;
      card.style.transform = `translate3d(-50%, -50%, 0) translate(${x}px, ${y}px) perspective(1100px) scale(${near}) rotateX(${p.y * -28 - tumble * 70}deg) rotateY(${p.x * 34 + tumble * p.spin * 6}deg) rotateZ(${p.spin * (0.4 + f)}deg)`;
    });

    // Milu crouches, jumps with both paws up at the throw, and sits again.
    const turn = (t - FIRST) / EVERY;
    const step = turn - Math.floor(turn);
    const thrown = Math.min(PROJECTS.length, Math.max(0, Math.floor(turn) + 1));
    const busy = turn > -0.35 && turn < PROJECTS.length - 0.5;
    const pose = !busy || (step > 0.45 && step < 0.65) ? 'sit' : step >= 0.65 ? 'crouch' : step < 0.22 ? 'throw' : 'land';
    if (pose !== view.pose) dial.current.dataset.pose = view.pose = pose;
    if (thrown !== view.thrown) {
      view.thrown = thrown;
      dial.current.querySelector('b').textContent = String(thrown).padStart(2, '0');
      dial.current.querySelectorAll('.dial-count path').forEach((el, i) => el.toggleAttribute('data-lit', i < thrown));
    }
  };

  useScrollScene(box, ({ top, rect, vh }) => {
    if (!size.current) measure();
    // With less motion, one still from the middle of the scene: the cat, some projects and all the words.
    paint(calm ? STAND - 0.12 : top > 0 ? -top / vh : clamp(-top / (rect.height - size.current.h)) * LENGTH);
  });

  useEffect(() => {
    const again = () => {
      size.current = null;
      if (now.current !== null) paint(now.current);
    };
    const sizes = new ResizeObserver(again);
    sizes.observe(stage.current);
    sizes.observe(panes.current[0].firstElementChild);
    const theme = new MutationObserver(again);
    theme.observe(document.documentElement, { attributeFilter: ['data-theme'] });
    return () => {
      sizes.disconnect();
      theme.disconnect();
    };
  }, []);

  return (
    <section id="way" ref={box} className={calm ? 'way way-calm' : 'way'} style={{ '--length': LENGTH }} aria-labelledby="way-title">
      <h2 id="way-title" className="sr-only">Networks &amp; code</h2>
      <div ref={stage} className="way-stage" aria-hidden="true">
        <div className="way-sky">
          <canvas ref={canvas} className="tunnel" />
          <Dial ref={dial} />
        </div>
        <div ref={(el) => { panes.current[0] = el; }} className="way-pane way-tilted"><Words /></div>
        <div ref={(el) => { panes.current[1] = el; }} className="way-pane way-flat"><Words /></div>
        <div className="way-sky">
          {PROJECTS.map((p, i) => (
            <div key={p.slug} ref={(el) => { cards.current[i] = el; }} className="thrown" style={{ '--ratio': p.ratio }}>
              <div className="thrown-face"><Cover project={p.cover} play={false} /></div>
              <p>{p.title}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
