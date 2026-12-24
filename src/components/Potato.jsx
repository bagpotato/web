import { useEffect, useRef } from 'react';
import useScrollScene from '../hooks/useScrollScene.js';
import useNarrow, { useReducedMotion } from '../hooks/useNarrow.js';
import Dots from '../scenes/Dots.jsx';

const clamp = (v) => Math.min(1, Math.max(0, v));

// The potato rolls along the word, fills the letters it passes over and stands up as the last one.
export default function Potato({ light }) {
  const box = useRef(null);
  const row = useRef(null);
  const last = useRef(null);
  const ball = useRef(null);
  const turned = useRef(0);
  const size = useRef(null);
  const view = useRef(null);
  const narrow = useNarrow();
  const still = useReducedMotion();

  // On a phone the name takes three lines, so that it fills the screen.
  const [above, rolled] = narrow ? [['Bag', 'Pot'], 'At'] : [['Bag'], 'Potat'];

  const draw = (v) => {
    view.current = v;
    if (!size.current) return;
    const { from, to, wide, left, width } = size.current;
    // It is already on its way when the section reaches the top, and stands still for the last stretch.
    const way = still ? 1 : clamp((v.pinned * (v.rect.height - v.vh) + clamp((v.vh * 0.45 - v.top) / (v.vh * 0.45)) * v.vh * 0.25) / (v.rect.height - v.vh * 0.95));
    const t = 1 - (1 - way) ** 1.6;
    const x = from + (to - from) * t;
    ball.current.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`;
    // One turn for every perimeter: the oval measures about 0.37 of its canvas from the centre to the edge.
    turned.current = (to - x) / (wide * 0.37);
    row.current.style.setProperty('--filled', `${(100 * clamp((x + wide / 2 - left) / width)).toFixed(2)}%`);
  };
  useScrollScene(box, draw, { ease: 0.14 });

  // Sizes are read here, once per resize, and never while scrolling.
  const drawNow = useRef(draw);
  drawNow.current = draw;
  useEffect(() => {
    const measure = () => {
      const wide = ball.current.offsetWidth;
      const o = last.current;
      size.current = { wide, left: row.current.offsetLeft, width: row.current.offsetWidth, from: -wide * 1.05, to: row.current.offsetLeft + o.offsetLeft + o.offsetWidth / 2 - wide / 2 };
      if (view.current) drawNow.current(view.current);
    };
    const ro = new ResizeObserver(measure);
    [box, row, ball].forEach((ref) => ro.observe(ref.current));
    return () => ro.disconnect();
  }, [still, narrow]);

  return (
    <section id="potato" ref={box} className="tater" aria-labelledby="tater-title">
      <div className="tater-stage">
        <h2 id="tater-title" className="sr-only">bagpotato</h2>
        <p className="tater-bag" aria-hidden="true">{above.map((part) => <span key={part}>{part}</span>)}</p>
        <p className="tater-text">bagpotato is the name I publish under. The potato does nothing useful, but it does roll.</p>
        <p ref={row} className="tater-word" aria-hidden="true"><span className="tater-line">{rolled}<i ref={last}>o</i></span><span className="tater-fill">{rolled}</span></p>
        <div ref={ball} className="tater-ball"><Dots scene="potato" progress={turned} cell={narrow ? 2 : 3} light={light} look solid /></div>
        <div className="tater-ground" aria-hidden="true" />
      </div>
    </section>
  );
}
