import { LINKS } from '../data/links.js';
import Stars from './Stars.jsx';

const HILL = 'M0 180V120C200 90 340 140 560 118S900 70 1100 108S1340 120 1440 96V180Z';
// x, tree top, base, half width. Bases sit just inside the hill.
const PINES = [[120, 58, 118, 17], [160, 74, 120, 13], [192, 64, 124, 15], [520, 74, 128, 15], [556, 88, 126, 11], [900, 30, 96, 18], [945, 46, 94, 14], [985, 38, 100, 16], [1290, 66, 122, 15], [1330, 78, 122, 12]];

const pine = ([x, top, base, w]) => {
  const h = base - top;
  const side = (s) => `L${x + s * w * 0.5} ${top + h * 0.38}H${x + s * w * 0.25}L${x + s * w * 0.75} ${top + h * 0.7}H${x + s * w * 0.4}L${x + s * w} ${base}`;
  const left = `H${x - w}L${x - w * 0.4} ${top + h * 0.7}H${x - w * 0.75}L${x - w * 0.25} ${top + h * 0.38}H${x - w * 0.5}Z`;
  return `M${x} ${top}${side(1)}${left}`;
};

const external = { target: '_blank', rel: 'noopener noreferrer' };

export default function Contact() {
  return (
    <footer id="contact" className="-scroll-mt-24 pt-36 md:-scroll-mt-40 md:pt-52">
      <div className="wrap relative">
        <Stars />
        <h2 className="section-title wide">Write to me</h2>
        <p className="lead mt-5">About one of these projects, or one of yours.</p>
        <a href={`mailto:${LINKS.mail}`} className="mail wide">{LINKS.mail}</a>
      </div>

      <div className="relative mt-28 md:mt-32">
        {/* Where the cat curls up to sleep: the flat stretch of the hill between two groups of pines. */}
        <div className="hill-bed" data-perch="sleep" />
        <svg viewBox="0 0 1440 180" preserveAspectRatio="xMidYMax slice" className="hill" aria-hidden="true">
          <path fill="currentColor" d={`${HILL}${PINES.map(pine).join('')}`} />
        </svg>
        <div className="bg-ground pb-6 pt-2 text-on-ground">
          <div className="wrap flex flex-col gap-1 md:flex-row md:items-center md:justify-between">
            <p>© 2026 Juan David Morales Mendoza</p>
            <ul className="flex gap-6">
              <li><a href={LINKS.github} {...external} className="link">GitHub</a></li>
              <li><a href={LINKS.linkedin} {...external} className="link">LinkedIn</a></li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
