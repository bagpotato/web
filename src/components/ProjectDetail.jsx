import { useEffect, useLayoutEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { WORK } from '../data/work.js';
import { landedOn, projectHref, readSlug } from '../hooks/useProjectRoute.js';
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
  const slug = useRef(project.slug);
  const opener = useRef(null);
  const index = WORK.indexOf(project);
  const previous = WORK[(index - 1 + WORK.length) % WORK.length];
  const next = WORK[(index + 1) % WORK.length];

  useLayoutEffect(() => {
    const el = dialog.current;
    opener.current ??= document.activeElement;
    const from = opener.current;
    const linked = from === document.body && landedOn === slug.current;
    // Back to the carousel, on the card of the last project seen. If it was opened from another
    // section, the browser has already returned the focus there. React ignores focus events while it
    // removes the dialog, hence the wait.
    return () => requestAnimationFrame(() => {
      if (!el.isConnected && (linked || from.matches('.card'))) document.querySelector(`.card[data-slug="${slug.current}"]`)?.focus({ preventScroll: true });
    });
  }, []);

  useLayoutEffect(() => {
    const el = dialog.current;
    slug.current = project.slug;
    if (!el.open) el.showModal();
    el.scrollTop = 0;
  }, [project]);

  // The Back button leaves the address first; the dialog follows.
  useEffect(() => {
    const el = dialog.current;
    const sync = () => { if (!readSlug()) el.close(); };
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);

  // Closed, but still on screen until its exit ends.
  const leave = async () => {
    const el = dialog.current;
    await Promise.allSettled(el.getAnimations().map((a) => a.finished));
    if (el.isConnected && !el.open) onClose();
  };

  return (
    <dialog ref={dialog} onClose={leave} closedby="any" aria-labelledby="project-title" className="detail">
      <div className="tray-bar">
        <p>{project.group} <span className="tag">Open</span></p>
        <button type="button" autoFocus onClick={() => dialog.current.close()}>close <X size={14} aria-hidden="true" /></button>
      </div>
      <article key={project.slug}>
        <header className="detail-head">
          <h1 id="project-title" style={{ '--length': project.title.length }}>{project.title}</h1>
          <i aria-hidden="true" />
        </header>
        <div className="detail-grid">
          <div className={project.media ? 'detail-media' : 'detail-media detail-art'}><Cover project={project} /></div>
          <div className="detail-intro">
            <p>{project.summary}</p>
            <ProjectLinks project={project} />
          </div>
          <ul className="detail-points">
            {project.points.map((point) => <li key={point}>{point}</li>)}
          </ul>
          <dl className="detail-specs">
            <div><dt>Built with</dt><dd>{project.stack.join(', ')}</dd></div>
            {project.platforms && <div><dt>Runs on</dt><dd>{project.platforms}</dd></div>}
            <div><dt>Repository</dt><dd>bagpotato/{project.repo}</dd></div>
          </dl>
        </div>
      </article>
      <nav aria-label="Other projects" className="detail-nav">
        <Neighbor project={previous} label="Previous" />
        <Neighbor project={next} label="Next" />
      </nav>
    </dialog>
  );
}
