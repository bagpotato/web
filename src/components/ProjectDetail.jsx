import { useLayoutEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { WORK } from '../data/work.js';
import { projectHref } from '../hooks/useProjectRoute.js';
import Media from './Media.jsx';
import ProjectArt from './ProjectArt.jsx';
import ProjectLinks from './ProjectLinks.jsx';

function Neighbor({ project, label }) {
  // Replace instead of push, so Back always returns to the page and not through every project.
  const go = (e) => {
    e.preventDefault();
    window.location.replace(projectHref(project.slug));
  };

  return <a href={projectHref(project.slug)} onClick={go} className="link">{label}: {project.title}</a>;
}

export default function ProjectDetail({ project, onClose }) {
  const dialog = useRef(null);
  const index = WORK.indexOf(project);
  const previous = WORK[(index - 1 + WORK.length) % WORK.length];
  const next = WORK[(index + 1) % WORK.length];

  useLayoutEffect(() => {
    const el = dialog.current;
    el.showModal();
    return () => el.close();
  }, []);

  useLayoutEffect(() => {
    dialog.current.scrollTop = 0;
  }, [project]);

  return (
    <dialog ref={dialog} onClose={onClose} closedby="any" aria-labelledby="project-title" className="detail">
      <button type="button" autoFocus onClick={() => dialog.current.close()} className="icon-button detail-close" aria-label="Close"><X size={20} aria-hidden="true" /></button>
      <article key={project.slug}>
        {project.media && <div className="detail-media"><Media media={project.media} eager /></div>}
        {project.Art && <div className="detail-media detail-art"><ProjectArt Art={project.Art} canvas={project.canvas} /></div>}
        <div className="detail-body">
          <h1 id="project-title" className="project-title wide">{project.title}</h1>
          <p className="lead mt-4">{project.summary}</p>
          <ul className="detail-points">
            {project.points.map((point) => <li key={point}>{point}</li>)}
          </ul>
          <p className="mt-6 text-soft">Built with {project.stack.join(', ')}.</p>
          <div className="mt-8"><ProjectLinks project={project} /></div>
          <nav aria-label="Other projects" className="mt-10 flex flex-wrap justify-between gap-x-6 border-t border-line pt-4">
            <Neighbor project={previous} label="Previous" />
            <Neighbor project={next} label="Next" />
          </nav>
        </div>
      </article>
    </dialog>
  );
}
