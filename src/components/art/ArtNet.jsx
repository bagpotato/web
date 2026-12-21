import { useId } from 'react';
import { S } from '../../data/styles.js';

const SHIELD = 'M150 22 L262 60 V178 C262 256 216 308 150 340 C84 308 38 256 38 178 V60 Z';
const CHECKS = [
  { y: 112, name: 'UFW', ok: true },
  { y: 150, name: 'SSH' },
  { y: 188, name: 'DNS', ok: true },
  { y: 226, name: 'UID 0', ok: true }
];

// A shield with the audit inside: a line reads down the list and one check stays flagged.
export default function ArtNet() {
  // The drawing can be on the page twice: in its card and in its details.
  const shield = useId();
  return (
    <g {...S}>
      <clipPath id={shield}><path d={SHIELD} /></clipPath>
      <path d={SHIELD} fill="var(--bg)" />
      <path d="M150 34 L251 68 V178 C251 249 209 297 150 327 C91 297 49 249 49 178 V68 Z" opacity=".4" />
      <g clipPath={`url(#${shield})`}>
        <path d="M38 82 H262 M38 264 H262" opacity=".55" />
        <path d="M60 360 L156 264 M84 360 L180 264 M108 360 L204 264 M132 360 L228 264 M156 360 L252 264 M36 360 L132 264 M12 360 L108 264" opacity=".3" />
        {CHECKS.map(({ y, name, ok }) => (
          <g key={name}>
            <text x="66" y={y + 6} fontSize="16" fill="currentColor" stroke="none">{name}</text>
            <path d={`M136 ${y} H196`} strokeDasharray="1 6" opacity=".6" />
            {ok
              ? <path d={`M212 ${y} L219 ${y + 7} L232 ${y - 8}`} strokeWidth="2.5" />
              : <g className="led"><path d={`M222 ${y - 13} L236 ${y + 10} H208 Z`} fill="currentColor" /><path d={`M222 ${y - 4} V${y + 2} M222 ${y + 6} V${y + 6.5}`} stroke="var(--bg)" strokeWidth="2.5" /></g>}
          </g>
        ))}
        <rect x="38" y="60" width="224" height="30" fill="currentColor" stroke="none" opacity=".14">
          <animate attributeName="y" values="52;300" dur="4s" repeatCount="indefinite" />
        </rect>
        <path d="M38 60 H262" strokeWidth="2">
          <animateTransform attributeName="transform" type="translate" values="0 22;0 270" dur="4s" repeatCount="indefinite" />
        </path>
      </g>
    </g>
  );
}
ArtNet.box = '0 0 300 360';
