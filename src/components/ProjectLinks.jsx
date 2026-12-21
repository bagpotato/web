import { LINKS } from '../data/links.js';
import { projectHref } from '../hooks/useProjectRoute.js';

const external = { target: '_blank', rel: 'noopener noreferrer' };

export default function ProjectLinks({ project, details = false }) {
  const { slug, repo, title, download, demo } = project;
  const main = download ?? demo;

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
      {main && <a href={main.href} {...external} className="button">{main.label}</a>}
      {download && demo && <a href={demo.href} {...external} className="link">{demo.label}</a>}
      <a href={`${LINKS.github}/${repo}`} {...external} className={main ? 'link' : 'button'}>{main ? 'Code' : 'See the code on GitHub'}{main && <span className="sr-only"> of {title} on GitHub</span>}</a>
      {details && <a href={projectHref(slug)} className="link">Details<span className="sr-only"> about {title}</span></a>}
    </div>
  );
}
