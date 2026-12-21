import { useEffect, useRef } from 'react';
import { useMotion } from '../hooks/useMotion.jsx';
import { watchRendering } from '../hooks/watchRendering.js';

const FRAME = 60;
const noise = (i) => {
  const v = Math.sin(i * 127.1 + 3.7) * 43758.5453;
  return v - Math.floor(v);
};

// Bars along the bottom, like the signal of a badly tuned screen. Solid at the foot, broken into dashes
// higher up. Each canvas pixel is one cell; the gaps are painted too, so the cat sinks behind the bars.
// They swell slowly and never flash.
export default function Bars({ light, cell = 2 }) {
  const ref = useRef(null);
  const time = useRef(3);
  const { paused } = useMotion();

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    const style = getComputedStyle(canvas);
    let raf = 0;
    let last = 0;
    const draw = () => {
      const { width: w, height: h } = canvas;
      const t = time.current;
      const ink = style.color;
      const gap = style.getPropertyValue('--bg');
      ctx.clearRect(0, 0, w, h);
      for (let x = 0; x < w; x++) {
        // Neighbours share a height now and then, which makes bars of one, two or three cells.
        const i = noise(x) > 0.45 ? x : x - 1;
        const swell = 0.74 + 0.1 * Math.sin(x * 0.045 + t * 0.5) + 0.08 * Math.sin(x * 0.017 - t * 0.33);
        const beat = 1 + 0.1 * Math.sin(t * (0.5 + noise(i + 9)) + i * 2.4);
        const top = Math.round(h * swell * beat * (0.42 + 0.58 * noise(i + 1) ** 0.6));
        const foot = Math.round(h * (0.05 + 0.4 * noise(i + 4) ** 1.6));
        const dark = noise(i + 6) < 0.4;
        let y = 0;
        for (let k = 0; y < top; k++) {
          const size = y === 0 ? foot + 1 : 2 + Math.floor(noise(i * 31 + k) * (dark ? 7 : 13));
          const high = y / h;
          const on = y === 0 || noise(i * 17 + k * 7 + 2) > (dark ? 0.62 : 0.12) + high * 0.35;
          const end = Math.min(top, y + size);
          if (on || high < 0.62) {
            ctx.fillStyle = on ? ink : gap;
            ctx.fillRect(x, h - end, 1, end - y);
          }
          y = end;
        }
      }
    };
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      if (now - last < FRAME) return;
      time.current += Math.min(now - last, 100) / 1000;
      last = now;
      draw();
    };
    const resize = () => {
      canvas.width = Math.max(1, Math.round(canvas.clientWidth / cell));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight / cell));
      draw();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    let unwatch = () => {};
    if (!paused) {
      raf = requestAnimationFrame(loop);
      unwatch = watchRendering(canvas, (rendered) => {
        cancelAnimationFrame(raf);
        if (rendered) raf = requestAnimationFrame(loop);
      });
    }
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      unwatch();
    };
  }, [paused, light, cell]);

  return <canvas ref={ref} className="bars" aria-hidden="true" />;
}
