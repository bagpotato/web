import { useEffect, useRef } from 'react';
import useScrollScene from '../hooks/useScrollScene.js';
import useNarrow, { useReducedMotion } from '../hooks/useNarrow.js';
import Dots from '../scenes/Dots.jsx';

export default function Reach({ light }) {
  const box = useRef(null);
  const progress = useRef(0);
  const narrow = useNarrow();
  const still = useReducedMotion();
  // 0 while only the top of the window shows at the bottom of the screen, 1 when the drawing is centred.
  useScrollScene(box, ({ top, rect, vh }) => {
    const centred = (vh - rect.height) / 2;
    progress.current = still ? 1 : Math.min(1, Math.max(0, (vh * 0.65 - top) / (vh * 0.65 - centred)));
  });
  useEffect(() => { if (still) progress.current = 1; }, [still]);

  return (
    <div ref={box} className="reach" aria-hidden="true">
      <Dots scene="reach" progress={progress} cell={narrow ? 2 : 4} light={light} look />
      <p className="reach-title"><span>milu.exe</span><span>– □ ×</span></p>
    </div>
  );
}
