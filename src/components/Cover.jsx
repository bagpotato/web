import Media from './Media.jsx';
import ProjectArt from './ProjectArt.jsx';
import ArtFolder from './art/ArtFolder.jsx';
import ArtSkills from './art/ArtSkills.jsx';

// Projects without a picture whose drawing lives here, next to the other covers.
const DRAWN = { 'folder-cleaner': ArtFolder, 'claude-skills': ArtSkills };

// The part of a wide screenshot worth keeping when a card crops it.
const FOCUS = { starlight: '0%', loglens: '0%', orbe: '0%', milu: '44%', dotfiles: '84%' };
const ZOOM = { milu: 1.15, 'ascii-chill': 1.08 };

// What a project looks like: its picture or clip, or its drawing. `card` crops it to fill a tall card.
export default function Cover({ project, play, card = false }) {
  const { slug, media, canvas } = project;
  const Art = project.Art ?? DRAWN[slug];

  if (media) return <span className="cover-media" style={card ? { '--focus': FOCUS[slug], '--zoom': ZOOM[slug] } : undefined}><Media media={media} play={play} /></span>;
  if (Art) return <span className="cover-art"><ProjectArt Art={Art} canvas={canvas} play={play} fill={card} /></span>;
  return <span className="cover-type" aria-hidden="true">{project.title.split('-').map((word) => <span key={word}>{word}</span>)}</span>;
}
