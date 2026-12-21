import { ArtDesktop, ArtFirewall, ArtSort, ArtVoice } from '../components/art/DrawerArt.jsx';
import { FEATURED } from './featured.js';
import { WORK } from './work.js';

const media = (slug) => WORK.find((p) => p.slug === slug).media;

// The cabinet in the About section: rows of four columns. A cell is a drawer (it has an `id`),
// a hatched panel or an icon. `span` is how many columns it takes, and `slim` how many of the
// two that fit on a phone (0 leaves it out). `wide` puts a panoramic picture above the text.
export const CABINET = [
  [
    {
      id: 'milu', span: 2, slim: 1, title: 'Milu', big: true, note: 'a cat on the taskbar',
      text: FEATURED.find((p) => p.slug === 'milu').summary,
      facts: [['Coats', '7'], ['Builds', '4'], ['Outfits', '7']],
      media: media('milu'), wide: true, project: 'milu'
    },
    { hatch: true, span: 1, slim: 0 },
    { icon: 'cat', span: 1, slim: 1 }
  ],
  [
    { hatch: true, span: 1, slim: 0 },
    {
      id: 'desktop', span: 3, slim: 2, title: 'Desktop apps', note: 'Windows, Linux',
      text: 'Small, native and written in Rust. Starlight and Milu talk to Windows directly. Orbe goes through Tauri, so the same wheel also opens on Linux.',
      Art: ArtDesktop,
      lines: [['Starlight', 'WebView2, DirectComposition'], ['Orbe', 'Tauri 2'], ['Milu', 'Win32 API']],
      facts: [['Language', 'Rust'], ['Interfaces', 'TypeScript, React']], project: 'starlight'
    }
  ],
  [
    {
      id: 'networks', span: 2, slim: 1, title: 'Systems & networks', note: 'Ubuntu, Debian, NixOS',
      text: 'What I study at ITB: Linux servers, addressing, DNS and firewalls. SecNet-Auditor began as coursework there and turned into a tool that audits a whole server.',
      Art: ArtFirewall,
      lines: [['Netplan', 'interfaces and routes'], ['UFW', 'firewall'], ['SSH', 'remote access'], ['nginx', 'web server']],
      facts: [['Servers', 'Ubuntu, Debian'], ['My desktop', 'NixOS']], project: 'secnet-auditor'
    },
    {
      id: 'self-hosted', span: 2, slim: 1, title: 'Self-hosted tools', note: 'Docker, Loki, Vector',
      text: 'Software you run on your own server. LogLens reads its logs, puts the critical events first and explains any line in plain words.',
      facts: [['Server', 'Docker'], ['Reader', 'Web, Android']],
      media: media('loglens'), wide: true, project: 'loglens'
    }
  ],
  [
    { hatch: 'stripes', span: 1, slim: 1 },
    {
      id: 'scripts', span: 2, slim: 1, title: 'Scripts & services', note: 'Python, Bash',
      text: 'The small jobs nobody wants to do twice: an email that becomes a Notion task, or a Downloads folder that sorts itself.',
      Art: ArtSort,
      lines: [['Notion-Gmail', 'Google Apps Script'], ['Folder-Cleaner', 'Python'], ['SecNet-Auditor', 'Flask']],
      facts: [['Languages', 'Python, Bash'], ['Storage', 'SQLite']], project: 'notion-gmail'
    },
    { hatch: true, span: 1, slim: 0 }
  ],
  [
    {
      id: 'local-ai', span: 3, slim: 2, title: 'AI on your own hardware', note: 'Ollama, Qdrant, Whisper, Piper',
      text: 'An assistant that searches, remembers, sees and talks without leaving the machine. Risky tools lock for the rest of the turn once it has read something from the web.',
      Art: ArtVoice,
      lines: [['Ollama', 'models'], ['Qdrant', 'memory'], ['Whisper', 'listening'], ['Piper', 'speaking']],
      facts: [['Cloud', 'none'], ['API', 'OpenAI-compatible']], project: 'local-ai-agent'
    },
    { icon: 'star', span: 1, slim: 0 }
  ],
  [
    { icon: 'prompt', span: 1, slim: 1 },
    {
      id: 'terminal', span: 2, slim: 1, title: 'Terminal toys', note: 'eight games, five scenes',
      text: 'Things to play with or leave running: eight classic games in a single Python file, and calm scenes drawn with coloured characters.',
      lines: [['Scenes', 'black hole, Starry Night, campfire, coffee, sleeping cat'], ['Games', 'Snake, Wordle, Tetris, roguelike, Game of Life, Hangman, Minesweeper, Pong']],
      facts: [['Games-in-terminal', 'no dependencies'], ['ascii-chill', 'NumPy']],
      media: media('ascii-chill'), project: 'ascii-chill'
    },
    { hatch: true, span: 1, slim: 0 }
  ],
  [
    {
      id: 'nixos', span: 2, slim: 1, title: 'NixOS', big: true, note: 'my desktop, in code',
      text: 'My own machine is a repository. One command rebuilds the whole system, from the boot loader to the terminal theme.',
      lines: [['System', 'boot, graphics, network, desktop, apps, Ollama'], ['Home', 'terminal, prompt, theme']],
      facts: [['Window manager', 'Hyprland'], ['Inputs', 'pinned with a flake']],
      media: media('dotfiles'), project: 'dotfiles'
    },
    { hatch: true, span: 1, slim: 0 },
    {
      id: 'school', span: 1, slim: 1, title: 'School', note: 'ITB, Barcelona', stamp: 'year 2',
      text: 'Second year of Microcomputer Systems and Networks (SMX) at ITB. Before that, compulsory secondary education (ESO) at INS Nou Barris.',
      steps: [['INS Nou Barris', 'ESO, completed'], ['ITB', 'SMX, second year']],
      facts: [['Now', 'SMX'], ['Where', 'Barcelona']]
    }
  ]
];
