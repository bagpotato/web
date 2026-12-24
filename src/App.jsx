import { useEffect } from 'react';
import useTheme from './hooks/useTheme.js';
import useProjectRoute from './hooks/useProjectRoute.js';
import { MotionProvider } from './hooks/useMotion.jsx';
import { WORK } from './data/work.js';
import Preloader from './components/Preloader.jsx';
import Nav from './components/Nav.jsx';
import Hero from './components/Hero.jsx';
import Reach from './components/Reach.jsx';
import About from './components/About.jsx';
import Potato from './components/Potato.jsx';
import Work from './components/Work.jsx';
import Way from './components/Way.jsx';
import Screens from './components/Screens.jsx';
import Questions from './components/Questions.jsx';
import Contact from './components/Contact.jsx';
import ProjectDetail from './components/ProjectDetail.jsx';

export default function App() {
  const [light, toggleTheme] = useTheme();
  const [slug, closeProject] = useProjectRoute();
  const project = WORK.find((p) => p.slug === slug);

  useEffect(() => {
    if (window.location.hash) document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
  }, []);

  return (
    <MotionProvider>
      <Preloader />
      <a href="#content" className="skip button button-main">Skip to content</a>
      <Nav light={light} toggleTheme={toggleTheme} />
      <main id="content" tabIndex={-1}>
        <Hero light={light} />
        <Reach light={light} />
        <About light={light} />
        <Potato light={light} />
        <Work />
        <Way />
        <Screens />
        <Questions />
      </main>
      <Contact light={light} />
      <div className="grain" aria-hidden="true" />
      {project && <ProjectDetail project={project} onClose={closeProject} />}
    </MotionProvider>
  );
}
