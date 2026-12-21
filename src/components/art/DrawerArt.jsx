import { S } from '../../data/styles.js';

// The drawings inside the drawers that have no picture. Each one shows what its text says.
const dot = { fill: 'currentColor', stroke: 'none' };
const soft = { stroke: 'var(--soft)' };
const text = { fill: 'var(--soft)', stroke: 'none', fontSize: 13, fontFamily: 'var(--mono)' };
const middle = { ...text, textAnchor: 'middle' };

// A desktop with Starlight's grid, Orbe's half wheel at the edge and Milu on the taskbar.
export function ArtDesktop() {
  return (
    <g {...S}>
      <clipPath id="desk"><rect x="30" y="16" width="340" height="188" /></clipPath>
      <rect x="30" y="16" width="340" height="188" />
      <path d="M160 224h80M200 204v20" {...soft} />
      <g {...soft}>
        <rect x="50" y="36" width="104" height="60" />
        <rect x="50" y="104" width="48" height="56" />
        <rect x="162" y="104" width="56" height="56" />
      </g>
      <rect x="162" y="36" width="56" height="60" fill="var(--grid)">
        <animate attributeName="x" values="162;162;106;106;162" keyTimes="0;.3;.4;.85;1" dur="9s" repeatCount="indefinite" />
        <animate attributeName="y" values="36;36;104;104;36" keyTimes="0;.3;.4;.85;1" dur="9s" repeatCount="indefinite" />
        <animate attributeName="width" values="56;56;48;48;56" keyTimes="0;.3;.4;.85;1" dur="9s" repeatCount="indefinite" />
        <animate attributeName="height" values="60;60;56;56;60" keyTimes="0;.3;.4;.85;1" dur="9s" repeatCount="indefinite" />
      </rect>
      <path d="M58 46h32M58 56h70M58 66h50" {...soft} />
      <g clipPath="url(#desk)">
        <circle cx="370" cy="98" r="72" fill="var(--bg)" />
        <circle cx="370" cy="98" r="46" {...soft} />
        <circle cx="370" cy="98" r="18" />
        <g>
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <rect key={a} x="306" y="93" width="10" height="10" transform={`rotate(${a} 370 98)`} {...dot} />)}
          <animateTransform attributeName="transform" type="rotate" values="0 370 98;0 370 98;45 370 98;45 370 98;90 370 98" keyTimes="0;.35;.5;.85;1" dur="5s" repeatCount="indefinite" />
        </g>
        <g>
          {[20, 80, 140, 200, 260, 320].map((a) => <circle key={a} cx="338" cy="98" r="4" transform={`rotate(${a} 370 98)`} fill="var(--bg)" />)}
          <animateTransform attributeName="transform" type="rotate" values="0 370 98;0 370 98;-60 370 98" keyTimes="0;.6;1" dur="5s" repeatCount="indefinite" />
        </g>
      </g>
      <path d="M30 186h340M40 195h10M56 195h10M72 195h10" {...soft} />
      <path d="M-14 0v-9h-3v-5h2v3h13v-5l3 3h4l3-3v9h-3v7h-3v-4h-10v4z" {...dot}>
        <animateMotion path="M60 183H300" dur="14s" repeatCount="indefinite" />
      </path>
    </g>
  );
}

const PORTS = [[60, '22', 'SSH'], [108, '443', 'nginx']];

// Traffic reaches the firewall. Two ports are open and the rest stops there.
export function ArtFirewall() {
  return (
    <g {...S}>
      <path d="M34 60H250M34 108H250M34 156H150" className="flow" {...soft} />
      {[60, 108, 156].map((y) => <circle key={y} cx="28" cy={y} r="5" />)}
      <rect x="156" y="28" width="22" height="160" fill="var(--bg)" />
      <path d="M156 46l18-18M156 64l22-22M156 82l22-22M156 100l22-22M156 118l22-22M156 136l22-22M156 154l22-22M156 172l22-22M160 188l18-18" {...soft} />
      <path d="M154 60h26M154 108h26" stroke="var(--bg)" strokeWidth="14" strokeLinecap="butt" />
      <path d="M156 53h22M156 67h22M156 101h22M156 115h22" />
      <path d="M144 150l12 12M156 150l-12 12" />
      <rect x="246" y="28" width="130" height="160" fill="var(--bg)" />
      {PORTS.map(([y, port, name]) => (
        <g key={port}>
          <rect x="256" y={y - 16} width="110" height="32" {...soft} />
          <text x="265" y={y + 5} {...text} fill="var(--ink)">{port}</text>
          <text x="309" y={y + 5} {...text}>{name}</text>
        </g>
      ))}
      <path d="M256 150h110M256 162h110M256 174h76" {...soft} />
      <circle className="led" cx="358" cy="174" r="3" {...dot} />
      <text x="28" y="218" {...text}>network</text>
      <text x="167" y="218" {...middle}>UFW</text>
      <text x="311" y="218" {...middle}>server</text>
      {[['M34 60H256', '2.6s', 0], ['M34 108H256', '2.2s', 0.7], ['M34 108H256', '3.1s', 1.9]].map(([path, dur, wait]) => (
        <circle key={dur} r="4" {...dot}><animateMotion path={path} dur={dur} begin={`-${wait}s`} repeatCount="indefinite" /></circle>
      ))}
      <circle r="4" {...dot}>
        <animateMotion path="M34 156H146" dur="2.8s" repeatCount="indefinite" keyPoints="0;1;1" keyTimes="0;.6;1" calcMode="linear" />
        <animate attributeName="opacity" values="1;1;0;0" keyTimes="0;.6;.8;1" dur="2.8s" repeatCount="indefinite" />
      </circle>
    </g>
  );
}

const FOLDERS = ['Images', 'Videos', 'Code', 'Docs'];

// Downloads empties itself: every file goes to the folder of its type.
export function ArtSort() {
  return (
    <g {...S}>
      <path d="M152 62V24h32l8 9h56v29z" />
      <text x="200" y="54" {...middle} fill="var(--ink)">Downloads</text>
      {FOLDERS.map((name, i) => {
        const x = 55 + i * 96.7;
        const path = `M200 62V104H${x}V156`;
        return (
          <g key={name}>
            <path d={path} className="flow" {...soft} />
            <path d={`M${x - 38} 212v-44h26l7 8h43v36z`} fill="var(--bg)" />
            <text x={x} y="200" {...middle}>{name}</text>
            <g opacity="0">
              <path d="M-7 -9h9l5 5v13h-14z" fill="var(--ink)" stroke="none" />
              <animateMotion path={path} dur="6s" begin={`${i * 1.5 - 6}s`} repeatCount="indefinite" keyPoints="0;1;1" keyTimes="0;.3;1" calcMode="linear" />
              <animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;.03;.27;.31;1" dur="6s" begin={`${i * 1.5 - 6}s`} repeatCount="indefinite" />
            </g>
          </g>
        );
      })}
    </g>
  );
}

const WAVE = [10, 22, 38, 26, 44, 18, 30, 12];

function Wave({ x, begin }) {
  return WAVE.map((size, i) => (
    <rect key={i} x={x + i * 9} y={96 - size / 2} width="4" height={size} {...dot}>
      <animate attributeName="height" values={`${size};6;6;${size}`} keyTimes="0;.25;.75;1" dur="4s" begin={begin} repeatCount="indefinite" />
      <animate attributeName="y" values={`${96 - size / 2};93;93;${96 - size / 2}`} keyTimes="0;.25;.75;1" dur="4s" begin={begin} repeatCount="indefinite" />
    </rect>
  ));
}

// You talk, the model answers, and nothing crosses the edge of the machine.
export function ArtVoice() {
  return (
    <g {...S}>
      <rect x="12" y="12" width="376" height="216" strokeDasharray="3 5" {...soft} />
      <Wave x={34} begin="-1s" />
      <Wave x={299} begin="-3s" />
      <path d="M112 96h52M236 96h52M200 132v30" className="flow" {...soft} />
      <circle cx="200" cy="96" r="34" />
      <circle cx="200" cy="96" r="20" {...soft} />
      <circle cx="200" cy="96" r="7" {...dot}><animate attributeName="r" values="7;12;7" dur="2s" repeatCount="indefinite" /></circle>
      <text x="68" y="148" {...middle}>Whisper</text>
      <text x="200" y="46" {...middle}>Ollama</text>
      <text x="333" y="148" {...middle}>Piper</text>
      {[0, 1, 2].map((r) => [0, 1, 2, 3, 4, 5, 6, 7].map((c) => <rect key={`${r}${c}`} x={157 + c * 11} y={170 + r * 11} width="7" height="7" className={(r * 3 + c * 5) % 7 === 1 ? 'led' : undefined} style={{ animationDelay: `${c * 0.2}s` }} fill={(r * 3 + c * 5) % 7 < 3 ? 'currentColor' : 'none'} {...soft} strokeWidth="1" />))}
      <text x="256" y="190" {...text}>Qdrant</text>
    </g>
  );
}
