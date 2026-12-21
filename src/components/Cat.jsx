import { useEffect, useRef, useState } from 'react';
import { useMotion } from '../hooks/useMotion.jsx';

// Milu, drawn with the app's own sprites (Milu/src/sprites.rs, 20 × 20 px per frame).
// It walks along the top edge of any element with [data-perch], like the app does with windows,
// and drops onto the next one when its perch scrolls away. On data-perch="sleep" it curls up.
const SIZE = 60;
const WALK = [0, 1, 2, 3, 4, 5, 6, 7];
const SIT = [8, 8, 8, 9, 9, 8, 8, 8, 10, 10, 8, 11, 12, 11, 8, 8];
const GROOM = [13, 14, 15, 14, 15, 14, 16, 13];
const SLEEP = [17, 18, 19, 19, 18, 17];
const FALL = [20, 21];
const LAND = 22;

const SPEED = 46; // px per second
const GRAVITY = 1900;
const NAV = 64;
const random = (min, max) => min + Math.random() * (max - min);

export default function Cat() {
  const cat = useRef(null);
  const sprite = useRef(null);
  const pet = useRef(() => {});
  const [hearts, setHearts] = useState([]);
  const { paused } = useMotion();

  useEffect(() => {
    const perches = [...document.querySelectorAll('[data-perch]')];
    const el = cat.current;
    let perch = null;
    let x = 0; // from the left edge of the perch
    let lift = 0; // height above the perch, while falling or hopping
    let speed = 0;
    let facing = 1;
    let mode = 'sit';
    let since = 0;
    let until = 0;
    let target = 0;
    let away = 0;
    let last = 0;
    let raf = 0;

    const room = () => Math.max(0, perch.getBoundingClientRect().width - SIZE);
    const visible = (p) => {
      const { top } = p.getBoundingClientRect();
      return top > NAV + SIZE * 0.6 && top < window.innerHeight - 8;
    };
    const set = (next, now, seconds = 0) => {
      mode = next;
      since = now;
      until = now + seconds * 1000;
    };
    const draw = (frame) => {
      const r = perch.getBoundingClientRect();
      x = Math.min(x, room());
      const left = r.left + window.scrollX + x;
      const top = r.top + window.scrollY - SIZE - lift;
      el.style.transform = `translate(${Math.round(left)}px, ${Math.round(top)}px)`;
      sprite.current.style.setProperty('--frame', frame);
      sprite.current.style.setProperty('--facing', facing);
    };
    const settle = (now) => (perch.dataset.perch === 'sleep' ? set('sleep', now) : set('sit', now, random(2, 5)));

    const moveTo = (p, now) => {
      perch = p;
      x = p.dataset.perch === 'sleep' ? room() / 2 : room() * random(0.55, 0.85);
      lift = Math.max(80, p.getBoundingClientRect().top - NAV);
      speed = 0;
      set('fall', now);
    };

    const decide = (now) => {
      if (Math.random() < 0.25) {
        set('groom', now, 2.4);
        return;
      }
      target = random(0, room());
      facing = target > x ? 1 : -1;
      set('walk', now, 20);
    };

    const step = (now) => {
      raf = requestAnimationFrame(step);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      // Give the visitor a moment to finish scrolling before following them.
      if (visible(perch)) away = 0;
      else if (!away) away = now;
      else if (now - away > 450 && mode !== 'fall') {
        const next = perches.find(visible);
        if (next) moveTo(next, now);
      }

      const age = now - since;
      if (mode === 'fall') {
        speed += GRAVITY * dt;
        lift -= speed * dt;
        if (lift <= 0) {
          lift = 0;
          set('land', now, 0.18);
        }
        draw(FALL[Math.floor(age / 90) % 2]);
      } else if (mode === 'land') {
        draw(LAND);
        if (now > until) settle(now);
      } else if (mode === 'walk') {
        x += facing * SPEED * dt;
        draw(WALK[Math.floor(age / 95) % WALK.length]);
        if ((target - x) * facing <= 0 || now > until) settle(now);
      } else if (mode === 'groom') {
        draw(GROOM[Math.floor(age / 300) % GROOM.length]);
        if (now > until) settle(now);
      } else if (mode === 'sleep') {
        draw(SLEEP[Math.floor(age / 520) % SLEEP.length]);
      } else {
        draw(SIT[Math.floor(age / 230) % SIT.length]);
        if (now > until) decide(now);
      }
    };

    // Paused: it sits still on the best perch in view.
    if (paused) {
      const place = () => {
        perch = perches.find(visible) ?? perch ?? perches[0];
        x = perch.dataset.perch === 'sleep' ? room() / 2 : room() * 0.7;
        draw(perch.dataset.perch === 'sleep' ? SLEEP[0] : SIT[0]);
      };
      const ro = new ResizeObserver(place);
      ro.observe(document.body);
      window.addEventListener('scrollend', place);
      pet.current = () => {};
      el.style.visibility = 'visible';
      return () => {
        ro.disconnect();
        window.removeEventListener('scrollend', place);
      };
    }

    pet.current = () => {
      if (mode === 'fall') return;
      lift = 1;
      speed = -330;
      set('fall', performance.now());
    };
    last = performance.now();
    moveTo(perches.find(visible) ?? perches[0], last);
    raf = requestAnimationFrame((now) => {
      step(now);
      el.style.visibility = 'visible';
    });
    return () => cancelAnimationFrame(raf);
  }, [paused]);

  const onPet = () => {
    pet.current();
    setHearts((h) => [...h, Date.now() + Math.random()]);
  };

  return (
    <button ref={cat} type="button" className="cat" onClick={onPet} aria-label="Pet Milu, the cat">
      <span ref={sprite} className="cat-sprite" />
      {hearts.map((id) => (
        <svg key={id} className="cat-heart" viewBox="0 0 5 5" shapeRendering="crispEdges" aria-hidden="true" onAnimationEnd={() => setHearts((h) => h.filter((other) => other !== id))}>
          <path fill="#ff4d7d" d="M1 0h1v1h1V0h1v1h1v2H4v1H3v1H2V4H1V3H0V1h1z" />
        </svg>
      ))}
    </button>
  );
}
