const ARM = 'M50 50C41 45 48 24 50 6C52 24 59 45 50 50Z';

export default function Star({ className = '', armClass }) {
  return (
    <svg viewBox="0 0 100 100" className={className} fill="currentColor" aria-hidden="true">
      {[0, 90, 180, 270].map((deg) => <path key={deg} d={ARM} pathLength="1" className={armClass} transform={`rotate(${deg} 50 50)`} />)}
    </svg>
  );
}
