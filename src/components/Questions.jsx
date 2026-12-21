import { FAQ } from '../data/faq.js';
import Milu from './Milu.jsx';

// Two frames of a bird on a 12 × 9 grid: wings up and wings down.
const WINGS = [
  ['...XX', '...XXX', '....XXX', 'X...XXXX.XX', 'XXXXXXXXXXXX', '.XXXXXXXXX', '....XXX'],
  ['', '', '', 'X.......XXX', 'XXXXXXXXXXXX', '.XXXXXXXXX', '....XXXX', '...XXX', '...XX']
].map((rows) => rows.map((row, y) => [...row].map((c, x) => (c === 'X' ? `M${x} ${y}h1v1h-1z` : '')).join('')).join(''));

// [height in % of the screen, width in px, seconds to cross, head start in seconds]
const BIRDS = [[17, 36, 21, 3], [23, 60, 17, 4], [30, 36, 23, 6], [71, 48, 19, 13], [78, 36, 25, 15]];

export default function Questions() {
  return (
    <section id="questions" className="faq" aria-labelledby="faq-title">
      <h2 id="faq-title" className="sr-only">Frequently asked questions</h2>
      <div className="faq-letters">
        <div className="birds" aria-hidden="true">
          {BIRDS.map(([top, width, seconds, start]) => (
            <svg key={top} viewBox="0 0 12 9" style={{ top: `${top}%`, width, '--cross': `${seconds}s`, '--start': `${-start}s` }}>
              {WINGS.map((d) => <path key={d} d={d} />)}
            </svg>
          ))}
        </div>
        <span aria-hidden="true">F</span>
        <p>{FAQ.length} questions<br />with short answers</p>
        <span aria-hidden="true">A</span>
        <p>Anything else goes<br />to the email below</p>
        <span aria-hidden="true">Q</span>
      </div>
      <div className="faq-list">
        <Milu />
        {FAQ.map(([question, answer, about]) => (
          <details key={question}>
            <summary><span>{question}</span><small>{about}</small></summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
