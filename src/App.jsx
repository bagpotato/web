import { useEffect } from 'react';
import useTheme from './hooks/useTheme.js';
import useProjectRoute from './hooks/useProjectRoute.js';
import { MotionProvider } from './hooks/useMotion.jsx';
import { WORK } from './data/work.js';
import Sky from './components/Sky.jsx';
import Nav from './components/Nav.jsx';
import Hero from './components/Hero.jsx';
import Projects from './components/Projects.jsx';
import About from './components/About.jsx';
import Contact from './components/Contact.jsx';
import Cat from './components/Cat.jsx';
import ProjectDetail from './components/ProjectDetail.jsx';

export default function App() {
  const [dark, toggleTheme] = useTheme();
  const [slug, closeProject] = useProjectRoute();
  const project = WORK.find((p) => p.slug === slug);

  useEffect(() => {
    if (window.location.hash) document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
  }, []);

  return (
    <MotionProvider>
      <a href="#content" className="skip button">Skip to content</a>
      <Sky />
      <Nav dark={dark} toggleTheme={toggleTheme} />
      <main id="content" tabIndex={-1}>
        <Hero />
        <Projects />
        <About />
      </main>
      <Contact />
      <Cat />
      {project && <ProjectDetail project={project} onClose={closeProject} />}
    </MotionProvider>
  );
}
