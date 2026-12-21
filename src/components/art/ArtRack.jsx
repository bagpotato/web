import { S } from '../../data/styles.js';

const TOOLS = [
  { x: 22, y: 22, route: 'M61 88 V118 H112 V132', icon: <><circle cx="0" cy="0" r="17" /><ellipse cx="0" cy="0" rx="7" ry="17" /><path d="M-17 0 H17" /></> },
  { x: 200, y: 22, route: 'M239 88 V118 H188 V132', icon: <path d="M-8 -12 L-20 0 L-8 12 M8 -12 L20 0 L8 12 M4 -16 L-4 16" /> },
  { x: 22, y: 272, route: 'M61 272 V242 H112 V228', icon: <><ellipse cx="0" cy="-10" rx="17" ry="6" /><path d="M-17 -10 V10 C-17 18 17 18 17 10 V-10 M-17 0 C-17 8 17 8 17 0" /></> },
  { x: 200, y: 272, route: 'M239 272 V242 H188 V228', icon: <><path d="M-22 0 C-12 -15 12 -15 22 0 C12 15 -12 15 -22 0 Z" /><circle r="6" fill="currentColor" /></> }
];
const PINS = [150, 165, 180, 195, 210];

// The model runs in the middle of the machine; the web, code, memory and sight hang off it.
export default function ArtRack() {
  return (
    <g {...S}>
      <path d="M150 20 V120 M150 240 V340 M20 180 H90 M210 180 H280" strokeDasharray="1 7" opacity=".6" />
      {TOOLS.map(({ x, y, route, icon }, i) => (
        <g key={route}>
          <path d={route} opacity=".45" strokeWidth="6" />
          <path className="flow" d={route} />
          <circle r="4.5" fill="currentColor" stroke="none">
            <animateMotion dur="3.2s" begin={`${i * -0.8}s`} repeatCount="indefinite" path={route} keyPoints="1;0;1" keyTimes="0;.5;1" calcMode="linear" />
          </circle>
          <rect x={x} y={y} width="78" height="66" fill="var(--bg)" />
          <path d={`M${x} ${y + 54} H${x + 78}`} opacity=".4" />
          <g transform={`translate(${x + 39} ${y + 27})`}>{icon}</g>
          <circle className="led" style={{ animationDelay: `${i * 0.4}s` }} cx={x + 70} cy={y + 60} r="2" fill="currentColor" stroke="none" />
        </g>
      ))}
      <path d={PINS.map((p) => `M90 ${p} H102 M198 ${p} H210`).join('') + PINS.map((p) => `M${p - 30} 120 V132 M${p - 30} 228 V240`).join('')} strokeWidth="3" />
      <rect x="102" y="132" width="96" height="96" fill="var(--bg)" />
      <rect x="112" y="142" width="76" height="76" fill="currentColor" stroke="none" />
      <path d="M128 192 V168 L150 180 L172 168 V192" stroke="var(--bg)" strokeWidth="5" />
      <rect x="102" y="132" width="96" height="96">
        <animate attributeName="stroke-width" values="1.5;5;1.5" dur="3.2s" repeatCount="indefinite" />
      </rect>
    </g>
  );
}
ArtRack.box = '0 0 300 360';
