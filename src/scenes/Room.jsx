import { useEffect, useRef } from 'react';

const STEP = 0.14; // depth of one tile, as a part of the distance from the eye to the back wall
const COLUMNS = 8;
const lit = (a, b) => (a * 7 + b * 11 + a * b * 5) % 13 === 4;

// The walls, ceiling and floor around the cabinet: a room seen in one-point perspective, with
// `wall` (the cabinet) as its back wall. `box` is the section. The wall lines start at the
// cabinet's own rows, so they spread with them when a tray opens. `paint` lets About redraw
// in the same frame as it moves the page.
export default function Room({ box, wall, light, paint }) {
  const ref = useRef(null);
  const rows = useRef([]);

  paint.current = () => {
    const canvas = ref.current;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const offset = canvas.getBoundingClientRect().top;
    const back = wall.current.getBoundingClientRect();
    const cx = w / 2;
    const cy = h / 2;
    const half = back.width / 2;
    const top = back.top - offset;
    const bottom = back.bottom - offset;
    // Things only move away from the centre as they come closer, so what starts off screen stays off.
    const seen = (y) => y >= 0 && y <= h;

    const levels = [];
    let first = null;
    rows.current.forEach((row, i) => {
      const y = row.getBoundingClientRect().top - offset;
      const face = row.firstElementChild.offsetHeight;
      first ??= { y, face };
      levels.push([y, i]);
      if (row.offsetHeight > face + 2) levels.push([y + face, i + 20]);
    });
    for (let y = first.y - first.face, i = -1; y > top + 8; y -= first.face, i--) levels.push([y, i]);

    // How close the lines have to come to run off every side of the screen.
    let near = cx / half;
    if (seen(top) && top < cy) near = Math.max(near, cy / (cy - top));
    if (seen(bottom) && bottom > cy) near = Math.max(near, cy / (bottom - cy));
    near = Math.min(near, 7) * 1.02;

    const px = (x, s) => cx + x * s;
    const py = (y, s) => cy + (y - cy) * s;
    const quad = (x0, y0, x1, y1, a, b) => {
      ctx.beginPath();
      ctx.moveTo(px(x0, a), py(y0, a));
      ctx.lineTo(px(x1, a), py(y1, a));
      ctx.lineTo(px(x1, b), py(y1, b));
      ctx.lineTo(px(x0, b), py(y0, b));
      ctx.fill();
    };

    const color = getComputedStyle(canvas).color;
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 1;

    // One slice of the room per tile of depth, fainter as it gets closer to you.
    for (let i = 0, a = 1; a < near && i < 7; i++) {
      const b = Math.min(near, 1 / Math.max(0.02, 1 - STEP * (i + 1)));
      const fade = 0.95 - (i / 7) * 0.75;

      ctx.globalAlpha = fade * 0.2;
      for (const [y, n] of levels) {
        if (n > 19 || y > h || y + first.face < 0) continue;
        if (lit(n + 9, i)) quad(-half, y, -half, y + first.face, a, b);
        if (lit(n + 12, i + 3)) quad(half, y, half, y + first.face, a, b);
      }
      for (let c = 0; c < COLUMNS; c++) {
        const x = -half + (half * 2 * c) / COLUMNS;
        const x1 = x + (half * 2) / COLUMNS;
        if (seen(top) && lit(c + 2, i)) quad(x, top, x1, top, a, b);
        if (seen(bottom) && lit(c + 5, i + 1)) quad(x, bottom, x1, bottom, a, b);
      }

      ctx.globalAlpha = fade;
      ctx.beginPath();
      const line = (x, y) => {
        ctx.moveTo(px(x, a), py(y, a));
        ctx.lineTo(px(x, b), py(y, b));
      };
      for (const y of [top, bottom, ...levels.map((l) => l[0])]) {
        if (!seen(y)) continue;
        line(-half, y);
        line(half, y);
      }
      for (let c = 1; c < COLUMNS; c++) {
        const x = -half + (half * 2 * c) / COLUMNS;
        if (seen(top)) line(x, top);
        if (seen(bottom)) line(x, bottom);
      }
      if (b < near) ctx.rect(px(-half, b), py(top, b), half * 2 * b, (bottom - top) * b);
      ctx.stroke();
      a = b;
    }
    ctx.globalAlpha = 1;
  };

  useEffect(() => {
    let raf = 0;
    rows.current = [...wall.current.querySelectorAll('.cabinet-row')];
    const draw = () => {
      raf = 0;
      const r = box.current.getBoundingClientRect();
      if (r.bottom > 0 && r.top < window.innerHeight) paint.current();
    };
    const request = () => {
      raf ||= requestAnimationFrame(draw);
    };
    paint.current();
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    // Opening a drawer makes the room taller.
    const ro = new ResizeObserver(() => paint.current());
    ro.observe(wall.current);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', request);
      window.removeEventListener('resize', request);
      ro.disconnect();
    };
  }, [light, box, wall, paint]);

  return <div className="room-walls" aria-hidden="true"><canvas ref={ref} /></div>;
}
