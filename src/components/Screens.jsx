import { useEffect, useRef, useState } from 'react';
import { WORK } from '../data/work.js';
import { projectHref } from '../hooks/useProjectRoute.js';
import { useMotion } from '../hooks/useMotion.jsx';
import Media from './Media.jsx';

const pick = (slug) => WORK.find((p) => p.slug === slug);
const ROWS = [['starlight', 'orbe'], ['ascii-chill', 'milu'], ['loglens', 'dotfiles', 'map-of-catalonia']].map((row) => row.map(pick));
const SCREENS = ROWS.flat();
const VIDEOS = SCREENS.filter((p) => p.media.type === 'video').length;
const KIND = { video: 'Video', animated: 'Animation' };

const zone = { timeZone: 'Europe/Madrid', hour: '2-digit', minute: '2-digit' };
const short = new Intl.DateTimeFormat('en-GB', zone);
const long = new Intl.DateTimeFormat('en-GB', { ...zone, second: '2-digit' });

// Paused, it drops the seconds, so nothing in the bar keeps ticking.
function Clock({ paused }) {
  const [, tick] = useState(0);
  useEffect(() => {
    let timer;
    const next = () => {
      const step = paused ? 60000 : 1000;
      timer = setTimeout(() => { tick((n) => n + 1); next(); }, step - (Date.now() % step));
    };
    next();
    return () => clearTimeout(timer);
  }, [paused]);
  return <time className="tabular-nums">{(paused ? short : long).format()}</time>;
}

export default function Screens() {
  const { paused } = useMotion();
  const box = useRef(null);
  const [playing, setPlaying] = useState(0);

  // Media events don't bubble, so they are caught on the way down.
  const count = () => {
    const videos = [...box.current.querySelectorAll('video')];
    videos.forEach((v) => v.closest('.screen').toggleAttribute('data-live', !v.paused));
    setPlaying(videos.filter((v) => !v.paused).length);
  };

  return (
    <section id="screens" ref={box} className="screens" aria-labelledby="screens-title" onPlayCapture={count} onPauseCapture={count}>
      <div className="screens-bar">
        <h2 id="screens-title">What they look like running</h2>
        <p aria-hidden="true">{SCREENS.length} screens</p>
        <p aria-hidden="true"><i className="rec" data-on={!paused || undefined} />{paused ? 'Paused' : `Playing ${playing} of ${VIDEOS}`}</p>
        <p aria-hidden="true">Barcelona <Clock paused={paused} /></p>
      </div>
      <div className="screens-wall">
        {ROWS.map((row) => (
          <div key={row[0].slug} className="screens-row">
            {row.map((p) => (
              <a key={p.slug} href={projectHref(p.slug)} className="screen" style={{ '--ratio': p.media.width / p.media.height }}>
                <Media media={p.media} />
                <span className="screen-marks" aria-hidden="true" />
                <span className="screen-bar">
                  <span className="screen-name">{p.title}</span>
                  <span className="screen-kind" aria-hidden="true">{KIND[p.media.type] ?? 'Still'}</span>
                </span>
              </a>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
