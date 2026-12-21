import { LINKS } from '../data/links.js';
import { FEATURED } from '../data/featured.js';
import Media from './Media.jsx';
import ProjectLinks from './ProjectLinks.jsx';
import Stars from './Stars.jsx';

const external = { target: '_blank', rel: 'noopener noreferrer' };

export default function Hero() {
  const [starlight] = FEATURED;

  return (
    <section id="top" className="wrap relative pt-28 md:pt-36">
      <Stars />
      <h1 className="hero-title wide"><span className="block">I’m Juan David Morales.</span> I build software that runs on your own machine.</h1>
      <div className="mt-7 grid gap-6 md:grid-cols-[minmax(0,38rem)_auto] md:items-end md:justify-between">
        <p className="lead">A browser without tabs, a log viewer, an app launcher and a cat that lives on the taskbar. I’m a second-year SMX student at ITB in Barcelona.</p>
        <ul className="flex flex-wrap gap-x-6 gap-y-1">
          <li><a href={LINKS.github} {...external} className="link">GitHub</a></li>
          <li><a href={LINKS.linkedin} {...external} className="link">LinkedIn</a></li>
          <li><a href={`mailto:${LINKS.mail}`} className="link">Email</a></li>
        </ul>
      </div>

      <article id="projects" aria-labelledby="starlight-title" className="-scroll-mt-12 pt-28">
        <div className="window window-hero" data-perch><Media media={starlight.media} /></div>
        <div className="mt-8 grid gap-6 md:grid-cols-2 md:gap-16">
          <div>
            <h2 id="starlight-title" className="project-title wide">{starlight.title}</h2>
            <p className="mt-3 text-soft">{starlight.platforms}</p>
          </div>
          <div>
            <p className="lead">{starlight.text}</p>
            <div className="mt-6"><ProjectLinks project={starlight} details /></div>
          </div>
        </div>
      </article>
    </section>
  );
}
