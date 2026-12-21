import { FEATURED } from '../data/featured.js';
import { GROUPS } from '../data/work.js';
import { projectHref } from '../hooks/useProjectRoute.js';
import Media from './Media.jsx';
import ProjectLinks from './ProjectLinks.jsx';

// Starlight is in the hero; these three follow it. Milu's clip is a wide strip, so it takes the full row.
const LAYOUT = { loglens: 'feature feature-right', orbe: 'feature feature-left', milu: 'feature-wide' };

export default function Projects() {
  return (
    <>
      <div className="wrap grid gap-32 pt-36 md:gap-44 md:pt-52">
        {FEATURED.slice(1).map((project) => (
          <article key={project.slug} aria-labelledby={`${project.slug}-title`} className={LAYOUT[project.slug]}>
            <div className="window" data-perch><Media media={project.media} /></div>
            <div className="feature-text">
              <h2 id={`${project.slug}-title`} className="project-title wide">{project.title}</h2>
              <p className="lead">{project.text}</p>
              <p className="text-soft">{project.platforms}</p>
              <div className="mt-2"><ProjectLinks project={project} details /></div>
            </div>
          </article>
        ))}
      </div>

      <section aria-labelledby="more-title" className="wrap pt-36 md:pt-52">
        <h2 id="more-title" className="section-title wide">Smaller projects</h2>
        <div className="mt-10 md:mt-20">
          {GROUPS.map(({ name, items }) => (
            <section key={name} aria-label={name} className="shelf">
              {/* On wide screens the line above each group is a shelf: the cat walks on its empty left end. */}
              <span className="shelf-perch" data-perch />
              <h3 className="shelf-name">{name}</h3>
              <ul>
                {items.map((p) => (
                  <li key={p.slug}>
                    <a href={projectHref(p.slug)} className="row">
                      <span className="row-title wide">{p.title}</span>
                      <span className="text-soft">{p.text}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </section>
    </>
  );
}
