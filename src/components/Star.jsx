const STAR = 'M50 2C51 42 58 49 98 50C58 51 51 58 50 98C49 58 42 51 2 50C42 49 49 42 50 2Z';

export default function Star({ className = '', armClass }) {
  return <svg viewBox="0 0 100 100" className={className} fill="currentColor" aria-hidden="true"><path d={STAR} pathLength="1" className={armClass} /></svg>;
}
