import { useEffect, useRef } from 'react';
import { useMotion } from '../hooks/useMotion.jsx';
import { watchRendering } from '../hooks/watchRendering.js';

const STEP = 11;
const ROW = 26;
const clamp = (v, max) => Math.max(-max, Math.min(max, v));
const smooth = (v) => { const t = Math.max(0, Math.min(1, v)); return t * t * (3 - 2 * t); };

// Vertical lines that bend like the contours of a map. The pointer pushes them apart,
// and the element in `around` stands among them like a stone in a stream: they open and go round it.
export default function Contours({ light, around }) {
  const ref = useRef(null);
  const { paused } = useMotion();
  const clock = useRef(6);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    const pointer = { x: -9999, y: -9999, on: 0, to: 0 };
    let w = 0;
    let h = 0;
    let stone = null;
    let raf = 0;
    let last = 0;

    // The relief at one point, -1 to 1. Cutting its tops flat gives long straight runs with sudden folds between them.
    const relief = (x, y, t) => {
      const a = Math.sin(y * 0.0081 + x * 0.0043 + t * 0.3);
      const b = Math.sin(y * 0.0163 - x * 0.0072 - t * 0.19);
      const c = Math.sin(y * 0.0037 + x * 0.0128 + t * 0.12);
      return clamp(a * 0.62 + b * 0.4 + c * 0.5, 0.5) * 2;
    };
    const trace = (x, t) => {
      // Slow swells in how far the lines travel leave calm ground beside the steep parts.
      const amount = 30 + 160 * (0.5 + 0.5 * Math.sin(x * 0.0061 + 0.6 + t * 0.05)) ** 2;
      for (let y = -ROW; y < h + ROW; y += ROW) {
        let px = x + relief(x, y, t) * amount;
        if (stone) {
          const side = x < stone.x ? -1 : 1;
          const beyond = Math.max(0, (px - stone.x) * side);
          const round = stone.x + side * Math.hypot(stone.half, beyond);
          px += (round - px) * smooth(1 - (Math.abs(y - stone.y) - stone.tall) / 90);
        }
        const dx = px - pointer.x;
        const dy = y - pointer.y;
        px += dx / (Math.abs(dx) + 24) * 110 * pointer.on * Math.exp(-(dx * dx + dy * dy) / 30000);
        if (y < 0) ctx.moveTo(px, y);
        else ctx.lineTo(px, y);
      }
    };
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const first = -Math.ceil(200 / STEP);
      const count = Math.ceil((w + 200) / STEP);
      for (const strong of [false, true]) {
        ctx.globalAlpha = strong ? 0.5 : 0.25;
        ctx.beginPath();
        for (let i = first; i <= count; i++) if ((i % 5 === 0) === strong) trace(i * STEP, clock.current);
        ctx.stroke();
      }
    };
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      if (now - last < 31) return;
      clock.current += Math.min(now - last, 100) / 1000;
      last = now;
      // The browser keeps rendering it for a while after it leaves the screen, just when the paw needs the time.
      if (canvas.getBoundingClientRect().bottom < 1) return;
      pointer.on += (pointer.to - pointer.on) * 0.08;
      draw();
    };
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.strokeStyle = getComputedStyle(canvas).color;
      ctx.lineWidth = 1;
      const box = canvas.getBoundingClientRect();
      const r = around?.current?.getBoundingClientRect();
      // On a phone the text takes the full width and has its own row, so nothing goes round it.
      stone = r && r.width < w * 0.75
        ? { x: r.left - box.left + r.width * 0.42, y: r.top - box.top + r.height / 2, half: r.width * 0.58 + 22, tall: r.height / 2 + ROW }
        : null;
      draw();
    };
    const move = (e) => {
      const r = canvas.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
      pointer.to = pointer.y < h ? 1 : 0;
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    if (around?.current) ro.observe(around.current);
    let unwatch = () => {};
    if (!paused) {
      unwatch = watchRendering(canvas, (rendered) => {
        cancelAnimationFrame(raf);
        if (rendered) raf = requestAnimationFrame(loop);
      });
      raf = requestAnimationFrame(loop);
      window.addEventListener('pointermove', move, { passive: true });
    }
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      unwatch();
      window.removeEventListener('pointermove', move);
    };
  }, [paused, light, around]);

  return <canvas ref={ref} className="contours" aria-hidden="true" />;
}
