import { EDU } from '../data/education.js';
import { TOOLS } from '../data/tools.js';

export default function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="wrap -scroll-mt-24 pt-36 md:-scroll-mt-40 md:pt-52">
      <h2 id="about-title" className="section-title wide">About me</h2>
      <div className="mt-10 grid gap-14 md:mt-14 md:grid-cols-2 md:gap-16">
        <div className="lead grid content-start gap-5">
          <p>I study Microcomputer Systems and Networks at ITB, where the day goes into Linux servers and networks. The desktop apps come after class.</p>
          <p>Some projects start as coursework, like SecNet-Auditor, and others because I wanted the tool to exist. I prefer software I can read, run and switch off myself, which is why most of it runs locally.</p>
        </div>
        <div className="grid gap-10">
          <div>
            <h3 className="font-semibold">What I work with</h3>
            <dl className="mt-3 grid gap-4">
              {TOOLS.map(({ area, items }) => (
                <div key={area}>
                  <dt className="text-soft">{area}</dt>
                  <dd>{items}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div>
            <h3 className="font-semibold">Education</h3>
            <ul className="mt-3 grid gap-4">
              {EDU.map((e) => (
                <li key={e.title}>
                  <p>{e.title}</p>
                  <p className="text-soft">{e.place}, {e.meta}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
