import { S } from '../../data/styles.js';

const ROWS = [
  { y: 96, name: 'DATE', to: 226 },
  { y: 126, name: 'PRIORITY', to: 214 },
  { y: 156, name: 'STATUS', to: 222 }
];

// The email opens and the task comes out of it, already filled in.
export default function ArtMail() {
  return (
    <g {...S}>
      <path d="M26 176 L150 88 L274 176 V334 H26 Z" fill="var(--bg)" />
      <path d="M40 172 L150 94 L260 172" opacity=".35" />
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 74;0 0;0 0;0 74" keyTimes="0;.22;.9;1" calcMode="spline" keySplines=".2 .8 .2 1;0 0 1 1;.6 0 .8 .2" dur="6s" repeatCount="indefinite" />
        <path d="M56 26 H222 L244 48 V260 H56 Z" fill="var(--bg)" />
        <path d="M222 26 V48 H244" />
        <rect x="72" y="44" width="16" height="16" />
        <path d="M100 52 H196" strokeWidth="4" />
        <path d="M56 74 H244" opacity=".5" />
        {ROWS.map(({ y, name, to }, i) => {
          const at = 0.3 + i * 0.1;
          return (
            <g key={name}>
              <text x="72" y={y + 4} fontSize="11" fill="currentColor" stroke="none">{name}</text>
              <path pathLength="1" strokeDasharray="1" strokeWidth="6" strokeLinecap="butt" d={`M150 ${y} H${to}`}>
                <animate attributeName="stroke-dashoffset" values="1;1;0;0" keyTimes={`0;${at};${at + 0.08};1`} dur="6s" repeatCount="indefinite" />
              </path>
              <path d={`M72 ${y + 15} H228`} opacity=".3" />
            </g>
          );
        })}
      </g>
      <path d="M26 176 L128 256 H172 L274 176 V334 H26 Z" fill="var(--bg)" />
      <path d="M26 334 L128 256 M274 334 L172 256" />
      <path d="M52 334 L132 270 M78 334 L142 282 M104 334 L158 290 M130 334 L172 300 M156 334 L186 310 M182 334 L200 320" opacity=".3" />
    </g>
  );
}
ArtMail.box = '0 0 300 360';
ArtMail.rest = 4.5;
