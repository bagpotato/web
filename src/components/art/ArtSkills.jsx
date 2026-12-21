import { S } from '../../data/styles.js';

const NET = Array.from({ length: 7 }, (_, i) => 36 + i * 38);

// The two skills as cartridges: one asks before it writes, the other keeps the bots out.
export default function ArtSkills() {
  return (
    <g {...S}>
      <path d="M24 22 H240 L276 50 V166 H176 V178 H124 V166 H24 Z" fill="var(--bg)" />
      <path d="M24 54 H276" opacity=".5" />
      <text x="38" y="44" fontSize="14" fill="currentColor" stroke="none">Scripting</text>
      <path d="M42 78 L54 88 L42 98" strokeWidth="3" />
      <path d="M68 88 H176" strokeWidth="7" strokeLinecap="butt" />
      <rect className="led" x="184" y="79" width="11" height="18" fill="currentColor" stroke="none" />
      <path className="draw" pathLength="1" d="M42 122 H132" strokeWidth="4" />
      <path className="draw" pathLength="1" d="M60 142 H222" strokeWidth="4" />

      <path d="M24 194 H124 V206 H176 V194 H276 V338 H24 Z" fill="var(--bg)" />
      <path d="M24 312 H276" opacity=".5" />
      <text x="38" y="330" fontSize="14" fill="currentColor" stroke="none">Antiscrap</text>
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 -5;0 0;3 0;0 0" keyTimes="0;.3;.6;.64;.7" dur="3s" repeatCount="indefinite" />
        <path d="M112 236 H188 V290 H112 Z M150 236 V222 M100 254 V274 M200 254 V274" />
        <circle cx="150" cy="219" r="3.5" fill="currentColor" />
        <circle cx="133" cy="258" r="6" fill="currentColor" /><circle cx="167" cy="258" r="6" fill="currentColor" />
        <path d="M134 277 H166" />
      </g>
      <path d={NET.map((x) => `M${x} 206 V312`).join('')} strokeWidth="4" strokeLinecap="butt" stroke="var(--bg)" />
      <path d={NET.map((x) => `M${x} 206 V312`).join('')} opacity=".85" />
      <path d="M24 226 H276 M24 294 H276" strokeWidth="3" />
    </g>
  );
}
ArtSkills.box = '0 0 300 360';
