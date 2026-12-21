import { useLayoutEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { WORK } from '../data/work.js';
import { projectHref } from '../hooks/useProjectRoute.js';
import Cover from './Cover.jsx';
import ProjectLinks from './ProjectLinks.jsx';

function Neighbor({ project, label }) {
  // Replace instead of push, so Back always returns to the page and not through every project.
  const go = (e) => {
    e.preventDefault();
    window.location.replace(projectHref(project.slug));
  };

  return <a href={projectHref(project.slug)} onClick={go}><span>{label}</span> {project.title}</a>;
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
      <div className="tray-bar">
        <p>{project.group} <span className="tag">Open</span></p>
        <button type="button" autoFocus onClick={() => dialog.current.close()}>close <X size={14} aria-hidden="true" /></button>
      </div>
      <article key={project.slug} className="detail-grid">
        <div className="detail-media"><Cover project={project} /></div>
        <div className="detail-body">
          <h1 id="project-title">{project.title}</h1>
          <p className="detail-summary">{project.summary}</p>
          <ul className="detail-points">
            {project.points.map((point) => <li key={point}>{point}</li>)}
          </ul>
          <dl>
            <div><dt>Built with</dt><dd>{project.stack.join(', ')}</dd></div>
            {project.platforms && <div><dt>Runs on</dt><dd>{project.platforms}</dd></div>}
          </dl>
          <ProjectLinks project={project} />
        </div>
      </article>
      <nav aria-label="Other projects" className="detail-nav">
        <Neighbor project={previous} label="Previous" />
        <Neighbor project={next} label="Next" />
      </nav>
    </dialog>
  );
}
