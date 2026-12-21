import { LINKS } from '../data/links.js';

const external = { target: '_blank', rel: 'noopener noreferrer' };

export default function ProjectLinks({ project }) {
  const { repo, title, download, demo } = project;
  const main = download ?? demo;

  return (
    <div className="links">
      {main && <a href={main.href} {...external} className="button button-main">{main.label}</a>}
      {download && demo && <a href={demo.href} {...external} className="button">{demo.label}</a>}
      <a href={`${LINKS.github}/${repo}`} {...external} className={main ? 'button' : 'button button-main'}>{main ? 'Code' : 'See the code on GitHub'}{main && <span className="sr-only"> of {title} on GitHub</span>}</a>
    </div>
  );
}
