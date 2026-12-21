import starlightDay from '../assets/work/starlight-day.webp';
import starlightNight from '../assets/work/starlight-night.webp';
import loglensSvg from '../assets/work/loglens.svg?url';
import loglensStill from '../assets/work/loglens.webp';
import orbeVideo from '../assets/work/orbe.mp4';
import orbeStill from '../assets/work/orbe.webp';
import miluVideo from '../assets/work/milu.mp4';
import miluStill from '../assets/work/milu.webp';

// The four projects with their own window on the home page. The first one is the hero.
export const FEATURED = [
  {
    slug: 'starlight',
    repo: 'Starlight',
    title: 'Starlight',
    text: 'A desktop browser with a grid where the tabs used to be. Web pages and widgets sit side by side on one canvas, and you move and resize them like cards.',
    media: { type: 'themed', day: starlightDay, night: starlightNight, width: 1760, height: 1004, alt: 'Starlight’s demo: a grid with a clock, a task list, notes and an inbox card, and a dock to switch between spaces.' },
    platforms: 'Windows 10 and 11. Linux with GTK 4.',
    download: { href: 'https://github.com/bagpotato/Starlight/releases/latest', label: 'Download Starlight' },
    demo: { href: 'https://starlight-browser.netlify.app/demo.html', label: 'Try it in the browser' },
    summary: 'Starlight swaps the tab strip for a grid. Real web pages and small sandboxed widgets share the same canvas, grouped into spaces you can switch between.',
    points: [
      'Draws pages with WebView2 and DirectComposition, so cards stay smooth while you move and resize them.',
      'Runs private spaces in isolated profiles and wipes them when you close them.',
      'Blocks ads and trackers natively.',
      'Isolates every widget, and a permission broker written in Rust decides what each one can do.',
      'Imports bookmarks and history from Chrome, Edge and Firefox without touching passwords or cookies.'
    ],
    stack: ['Rust', 'TypeScript', 'React', 'WebView2', 'DirectComposition', 'SQLite']
  },
  {
    slug: 'loglens',
    repo: 'loglens',
    title: 'LogLens',
    text: 'A log viewer you host yourself. It puts the critical events first, and an AI explains a log line in plain words.',
    media: { type: 'animated', src: loglensSvg, still: loglensStill, width: 1200, height: 552, alt: 'LogLens ranks six log lines by severity, explains an out-of-memory error and sends an alert to the phone.' },
    platforms: 'Docker on the server. Web app and Android app to read it.',
    download: { href: 'https://github.com/bagpotato/loglens/releases/latest', label: 'Download LogLens' },
    summary: 'LogLens collects the logs of your servers and ranks every event as critical, important, warning or normal, so what matters shows up first. The AI only labels and orders: it never hides a log.',
    points: [
      'Reads journald, Docker, nginx, Apache and auth.log through a Vector agent.',
      'Answers questions about your logs and cites real timestamps.',
      'Masks IP addresses and usernames before anything reaches the AI.',
      'Works with Ollama, Gemini or any OpenAI-compatible provider.',
      'Pushes critical events to your phone through ntfy.'
    ],
    stack: ['Rust', 'axum', 'TypeScript', 'React', 'Loki', 'Vector', 'Tauri', 'Docker']
  },
  {
    slug: 'orbe',
    repo: 'Orbe',
    title: 'Orbe',
    text: 'An app launcher that hides at the edge of the screen. Move the mouse there and a half wheel opens, with your apps in rings you can spin.',
    media: { type: 'video', src: orbeVideo, still: orbeStill, width: 800, height: 450, alt: 'Orbe’s half wheel opens from the edge of a desktop, spins its rings and launches an app. The captions are in Spanish.' },
    platforms: 'Windows. Linux on X11 and most Wayland desktops, except GNOME.',
    download: { href: 'https://github.com/bagpotato/Orbe/releases', label: 'Download Orbe' },
    summary: 'Orbe keeps your apps one gesture away. The wheel stays out of sight until the pointer touches its zone on the screen edge, and closes itself when you leave.',
    points: [
      'Spins each ring on its own with the mouse wheel or the arrow keys.',
      'Lets you place the trigger zone on any edge of any monitor.',
      'Steps aside when a game or a video fills the screen.',
      'Keeps every setting in one file you can edit by hand.'
    ],
    stack: ['Rust', 'Tauri 2', 'JavaScript']
  },
  {
    slug: 'milu',
    repo: 'Milu',
    title: 'Milu',
    text: 'A pixel cat that lives on the Windows taskbar. It climbs your windows, begs for food and purrs when you pet it. It’s the same cat that is walking around this page.',
    media: { type: 'video', src: miluVideo, still: miluStill, width: 1480, height: 500, alt: 'Milu walks along the top of a window, drops to the taskbar and scratches its post, next to its bowls and its bed.' },
    platforms: 'Windows 10 and 11.',
    download: { href: 'https://github.com/bagpotato/Milu/releases/latest', label: 'Download Milu' },
    summary: 'Milu is a desktop pet drawn pixel by pixel in Rust, straight on the Windows API. It finds the top edge of your open windows, jumps on them and rides along when you move them.',
    points: [
      'Comes in seven coats, four builds and seven outfits, from a propeller hat to a crown.',
      'Gets hungry and thirsty, and meows until you refill the bowls.',
      'Gets dizzy if you drop it from high up, and angry if you shake it.',
      'Makes every purr and meow in code: there are no audio files.'
    ],
    stack: ['Rust', 'Win32 API']
  }
];
