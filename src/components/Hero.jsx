import { useRef } from 'react';
import Contours from '../scenes/Contours.jsx';

// Two endless strips of tiny binary around the name. Fixed text, so it never differs between renders.
const bits = (seed) => {
  let n = seed;
  return Array.from({ length: 26 }, () => {
    n = (n * 1103515245 + 12345) % 2147483648;
    return (n >> 8 & 1023).toString(2).padStart(10, '0');
  }).join('/');
};
const Strip = ({ seed }) => <div className="bits" aria-hidden="true"><p>{`${bits(seed)}/`.repeat(2)}</p></div>;

export default function Hero({ light }) {
  const intro = useRef(null);
  return (
    <section id="top" className="hero" aria-labelledby="name">
      <Contours light={light} around={intro} />
      <p ref={intro} className="hero-intro">I build software that runs on your own machine: a browser without tabs, a log viewer, an app launcher and a cat that lives on the taskbar.</p>
      <div className="hero-band">
        <Strip seed={7} />
        <h1 id="name"><span>Juan David</span> <svg className="hero-star" viewBox="0 0 100 100" fill="currentColor" aria-hidden="true"><path d="M50 0C54 33 67 46 100 50C67 54 54 67 50 100C46 67 33 54 0 50C33 46 46 33 50 0Z" /></svg> <span>Morales</span></h1>
        <Strip seed={41} />
      </div>
    </section>
  );
}
