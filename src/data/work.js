import ArtNet from '../components/art/ArtNet.jsx';
import ArtWeb from '../components/art/ArtWeb.jsx';
import ArtMail from '../components/art/ArtMail.jsx';
import ArtRack from '../components/art/ArtRack.jsx';
import ArtBrain from '../components/art/ArtBrain.jsx';
import ArtGame from '../components/art/ArtGame.jsx';
import asciiVideo from '../assets/work/ascii-chill.mp4';
import asciiStill from '../assets/work/ascii-chill.webp';
import dotfilesStill from '../assets/work/dotfiles.webp';
import { FEATURED } from './featured.js';

// Everything else. `group` is the heading each one sits under in the list.
export const MORE = [
  {
    slug: 'secnet-auditor',
    group: 'Servers and systems',
    repo: 'SecNet-Auditor',
    title: 'SecNet-Auditor',
    text: 'Audits an Ubuntu or Debian server and shows what needs fixing.',
    Art: ArtNet,
    summary: 'A local dashboard that audits an Ubuntu or Debian server and shows what needs fixing. It started as an SMX course project. Out of the box it only reads and suggests; set an admin password and it can also apply a short list of guided fixes.',
    points: [
      'Checks Netplan configuration, DNS resolution and the state of each network interface.',
      'Flags an inactive UFW firewall, non-root accounts with UID 0 and file permissions looser than expected.',
      'Reads auth.log to spot SSH brute force per IP, and marks any IP that also logged in successfully.',
      'Shows a preview of every guided fix, makes a backup first and lets you undo it.'
    ],
    stack: ['Python', 'Flask', 'Bootstrap 5', 'UFW', 'Netplan']
  },
  {
    slug: 'map-of-catalonia',
    group: 'Web',
    repo: 'mapa-interactivo-cataluna',
    title: 'Interactive map of Catalonia',
    text: '98 places across Catalonia, Mallorca and Menorca on one map.',
    Art: ArtWeb,
    demo: { href: 'https://coneix-cat.netlify.app/', label: 'Open the map' },
    summary: 'An atlas for exploring Catalonia, Mallorca and Menorca. It puts 98 places on one map you can filter, search and open.',
    points: [
      'Filters by region and by type: city, medieval, coast, nature, heritage or viewpoint.',
      'Searches by place name or by comarca.',
      'Opens a sheet for each place with a description, highlights and the best time to go.'
    ],
    stack: ['TypeScript', 'Next.js', 'Leaflet']
  },
  {
    slug: 'notion-gmail',
    group: 'Automation',
    repo: 'Notion-Gmail',
    title: 'Notion-Gmail',
    text: 'Turns an email to yourself into a Notion task, attachments included.',
    Art: ArtMail,
    summary: 'Send yourself an email in a simple format and it becomes a Notion task, with its date, priority and status already filled in.',
    points: [
      'Only processes email from an authorized address, so spam never becomes a task.',
      'Uploads attachments to Google Drive and links them from the task.',
      'Adds a direct link back to the original Gmail thread.',
      'Replies to confirm the task exists and labels each email as processed or failed.'
    ],
    stack: ['JavaScript', 'Google Apps Script', 'Notion API', 'Gmail', 'Google Drive']
  },
  {
    slug: 'local-ai-agent',
    group: 'AI',
    repo: 'IA-local',
    title: 'Local AI agent',
    text: 'A private assistant on Ollama with web search, memory, vision and voice.',
    Art: ArtRack,
    summary: 'A private AI agent that runs on your own machine. Ollama serves the models, and a FastAPI layer with an OpenAI-compatible API adds the tools around them.',
    points: [
      'Runs Python in a throwaway Docker container with no network access.',
      'Blocks dangerous tools for the rest of a turn once it has read web or screen content.',
      'Searches the web through a filter that stops SSRF.',
      'Keeps memory in an embedded Qdrant database, sees the screen or webcam and works by voice.',
      'Splits independent tasks across parallel subagents.'
    ],
    stack: ['Python', 'FastAPI', 'Ollama', 'Qdrant', 'Docker', 'Whisper', 'Piper']
  },
  {
    slug: 'brain-agent',
    group: 'AI',
    repo: 'Brain-agent',
    title: 'Brain-agent',
    text: 'Give it a topic and it writes a note in your Obsidian vault.',
    Art: ArtBrain,
    canvas: true,
    summary: 'Give it a topic and it writes a structured note straight into an Obsidian vault. It runs on Ollama, so there is no cloud, no API key and no cost.',
    points: [
      'Writes YAML frontmatter, internal links and actionable sections into every note.',
      'Detects the type of note and files it in the right folder of the vault.',
      'Takes one topic at a time or runs as an interactive session.',
      'Uses only the Python standard library.'
    ],
    stack: ['Python', 'Ollama', 'Obsidian', 'Markdown']
  },
  {
    slug: 'games-in-terminal',
    group: 'Terminal',
    repo: 'Games-in-terminal',
    title: 'Games-in-terminal',
    text: 'Eight classic games in a single Python file.',
    Art: ArtGame,
    canvas: true,
    summary: 'Eight games and a relaxing clock in one Python file: Snake, Wordle, Tetris, a roguelike, Game of Life, Hangman, Minesweeper and Pong. Pick one from the menu and play in your terminal.',
    points: [
      'Needs nothing but Python: no installs and no dependencies.',
      'Reads the keyboard without blocking on Windows, Linux and macOS.',
      'Draws with ANSI codes on the alternate screen, so your terminal is untouched when you quit.',
      'Registers each game as one entry in a list, so adding another takes one line.'
    ],
    stack: ['Python', 'ANSI escape codes']
  },
  {
    slug: 'ascii-chill',
    group: 'Terminal',
    repo: 'ascii-chill',
    title: 'ascii-chill',
    text: 'Calm ASCII scenes to leave running in a terminal.',
    media: { type: 'video', src: asciiVideo, still: asciiStill, width: 744, height: 450, alt: 'A black hole with a spinning ring of light, drawn with coloured ASCII characters.' },
    summary: 'Five calm scenes drawn with colored ASCII characters: a black hole, Van Gogh’s Starry Night, a campfire, a cup of coffee and a sleeping cat. Each one draws itself in a few seconds and then loops.',
    points: [
      'Computes every frame as NumPy arrays, then maps brightness to characters and 24-bit color.',
      'Opens with an intro: the scene traces itself before the loop begins.',
      'Includes a menu to pick a scene with the arrow keys, or run any script on its own.',
      'Adapts to the terminal size and lets you set the frame rate with --fps.'
    ],
    stack: ['Python', 'NumPy', 'ANSI truecolor']
  },
  {
    slug: 'dotfiles',
    group: 'Servers and systems',
    repo: 'dotfiles',
    title: 'dotfiles',
    text: 'My NixOS desktop, described in code.',
    media: { type: 'image', src: dotfilesStill, width: 1600, height: 900, alt: 'A Hyprland desktop with a system monitor on the left and terminal windows on the right, in pink on dark grey.' },
    summary: 'The configuration of my own Linux machine: NixOS with Hyprland and Home Manager. One command rebuilds the whole system.',
    points: [
      'Splits the system into modules: boot, graphics, network, desktop, apps and Ollama.',
      'Manages the terminal, the prompt and the theme with Home Manager.',
      'Pins every input with a flake, so a rebuild gives the same result.'
    ],
    stack: ['NixOS', 'Hyprland', 'Home Manager']
  },
  {
    slug: 'folder-cleaner',
    group: 'Automation',
    repo: 'Folder-Cleaner',
    title: 'Folder-Cleaner',
    text: 'Sorts a messy Downloads folder into subfolders by type.',
    summary: 'A small Python script that files everything in a folder under Documents, Images, Videos, Code and so on. Run it once, or leave it watching for new files.',
    points: [
      'Never overwrites a file: a repeated name gets a number.',
      'Skips locked files and writes them to a log instead of stopping.',
      'Lets you change the categories in a config file.',
      'Uses only the Python standard library, on Windows, Linux and macOS.'
    ],
    stack: ['Python']
  },
  {
    slug: 'claude-skills',
    group: 'AI',
    repo: 'Claude-skills',
    title: 'Claude-skills',
    text: 'Two skills for Claude Code: writing scripts and protecting a site from scraping.',
    summary: 'Two skills for Claude Code, each packaged as a plugin.',
    points: [
      'Scripting asks what you need before it writes a Bash, Python or JavaScript script.',
      'Antiscrap hardens a site you own against scraping and checks every file for secrets before a deploy.'
    ],
    stack: ['Markdown']
  }
];

const ORDER = ['Servers and systems', 'AI', 'Terminal', 'Automation', 'Web'];
export const GROUPS = ORDER.map((name) => ({ name, items: MORE.filter((p) => p.group === name) }));

// Every project with a detail page, in the order the home page shows them.
export const WORK = [...FEATURED, ...GROUPS.flatMap((g) => g.items)];
