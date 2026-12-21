import { S } from '../../data/styles.js';

const SHEET = 'M-22 -28 H10 L22 -16 V28 H-22 Z M10 -28 V-16 H22';
const DRAWERS = [
  { y: 176, name: 'Documents' },
  { y: 218, name: 'Images' },
  { y: 260, name: 'Videos' },
  { y: 302, name: 'Code' }
];
// Where each loose file waits, how much it leans and the drawer it falls into.
const FILES = [
  { x: 62, y: 62, lean: -18, mark: 'M-12 -8 H4 M-12 2 H12 M-12 12 H12' },
  { x: 132, y: 86, lean: 12, mark: 'M-14 16 L-4 0 L3 9 L8 3 L14 16 Z' },
  { x: 198, y: 54, lean: -7, mark: 'M-6 -8 L10 3 L-6 14 Z' },
  { x: 246, y: 100, lean: 22, mark: 'M-5 -6 L-13 3 L-5 12 M5 -6 L13 3 L5 12' }
];

// Loose files on top, and the drawers they end up in.
export default function ArtFolder() {
  return (
    <g {...S}>
      <path d="M24 152 H276" strokeDasharray="1 7" opacity=".7" />
      {FILES.map(({ x, y, lean, mark }, i) => {
        const at = 0.12 + i * 0.14;
        return (
          <g key={mark}>
            <animateTransform attributeName="transform" type="translate" values={`0 0;0 0;${140 - x} ${200 - y + i * 42};${140 - x} ${200 - y + i * 42}`} keyTimes={`0;${at};${at + 0.14};1`} calcMode="spline" keySplines="0 0 1 1;.6 0 .9 .4;0 0 1 1" dur="8s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="1;1;0;0;1" keyTimes={`0;${at + 0.12};${at + 0.14};.94;1`} dur="8s" repeatCount="indefinite" />
            <g transform={`translate(${x} ${y}) rotate(${lean})`}>
              <path d={SHEET} fill="var(--bg)" />
              <path d={mark} />
            </g>
          </g>
        );
      })}
      {DRAWERS.map(({ y, name }, i) => (
        <g key={name}>
          <rect x="24" y={y} width="252" height="42" fill="var(--bg)" />
          <text x="38" y={y + 26} fontSize="14" fill="currentColor" stroke="none">{name}</text>
          <path d={`M206 ${y + 17} H254 V${y + 25} H206 Z`} />
          <rect x="24" y={y} width="252" height="42" fill="currentColor" stroke="none" opacity="0">
            <animate attributeName="opacity" values="0;0;.35;0;0" keyTimes={`0;${0.24 + i * 0.14};${0.27 + i * 0.14};${0.36 + i * 0.14};1`} dur="8s" repeatCount="indefinite" />
          </rect>
        </g>
      ))}
    </g>
  );
}
ArtFolder.box = '0 0 300 360';
