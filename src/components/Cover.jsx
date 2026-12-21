import { useEffect, useRef } from 'react';
import Media from './Media.jsx';
import ProjectArt from './ProjectArt.jsx';
import ArtFolder from './art/ArtFolder.jsx';
import ArtSkills from './art/ArtSkills.jsx';

// Projects without a picture whose drawing lives here, next to the other covers.
const DRAWN = { 'folder-cleaner': ArtFolder, 'claude-skills': ArtSkills };

// The part of a wide screenshot worth keeping when a card crops it.
const FOCUS = { starlight: '0%', loglens: '0%', orbe: '0%', milu: '34%', 'map-of-catalonia': '58%', dotfiles: '84%' };
const ZOOM = { loglens: 1.06, milu: 1.1, 'ascii-chill': 1.08 };

// Where Milu is in its clip, from 0 (left) to 1 (right), every 1/20 of the loop. In a tall card the crop follows the cat.
const PATH = [0.2, 0.2, 0.24, 0.26, 0.27, 0.3, 0.36, 0.43, 0.47, 0.47, 0.48, 0.54, 0.6, 0.61, 0.61, 0.64, 0.7, 0.77, 0.81, 0.81, 0.81];
const WINDOW = 0.3; // how much of the clip's width a card shows

function useFollow(on) {
  const ref = useRef(null);
  useEffect(() => {
    const video = on && ref.current.querySelector('video');
    if (!video?.requestVideoFrameCallback) return undefined;
    let request = 0;
    const follow = () => {
      const at = (video.currentTime / (video.duration || 1)) * (PATH.length - 1);
      const i = Math.min(PATH.length - 2, Math.floor(at));
      const x = PATH[i] + (PATH[i + 1] - PATH[i]) * (at - i);
      video.style.objectPosition = `${((x - WINDOW / 2) / (1 - WINDOW)) * 100}% 50%`;
      request = video.requestVideoFrameCallback(follow);
    };
    request = video.requestVideoFrameCallback(follow);
    return () => video.cancelVideoFrameCallback(request);
  }, [on]);
  return ref;
}

// What a project looks like: its picture or clip, or its drawing. `card` crops it to fill a tall card.
export default function Cover({ project, play, card = false }) {
  const { slug, media, canvas } = project;
  const Art = project.Art ?? DRAWN[slug];

  const follow = useFollow(card && slug === 'milu');

  if (media) return <span ref={follow} className="cover-media" style={card ? { '--focus': FOCUS[slug], '--zoom': ZOOM[slug] } : undefined}><Media media={media} play={play} /></span>;
  if (Art) return <span className="cover-art"><ProjectArt Art={Art} canvas={canvas} play={play} fill={card} /></span>;
  return <span className="cover-type" aria-hidden="true">{project.title.split('-').map((word) => <span key={word}>{word}</span>)}</span>;
}
