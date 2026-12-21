import { useEffect } from 'react';
import { Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { ProjectDetail } from './components/pages/ProjectDetail';
import { Footer } from './components/layout/Footer';
import { Navbar } from './components/layout/Navbar';
import { About } from './components/sections/About';
import { Contact } from './components/sections/Contact';
import { Experience } from './components/sections/Experience';
import { Hero } from './components/sections/Hero';
import { Projects } from './components/sections/Projects';
import { Skills } from './components/sections/Skills';
import { Button } from './components/ui/Button';

function Home() {
  const location = useLocation();
  const navigate = useNavigate();

  // Scroll to a requested section (from a "/#about" nav link or a project page's back button),
  // then clear the hash/state from the URL so a page refresh starts at the hero again.
  useEffect(() => {
    const target = (location.state as { scrollTo?: string } | null)?.scrollTo ?? location.hash.slice(1);
    if (!target) return;
    requestAnimationFrame(() => {
      document.getElementById(target)?.scrollIntoView();
      navigate('/', { replace: true, state: null });
    });
  }, [location, navigate]);

  return (
    <>
      <Hero />
      <About />
      <Skills />
      <Experience />
      <Projects />
      <Contact />
    </>
  );
}

function NotFound() {
  return (
    <section className="container-x flex min-h-[70vh] flex-col items-start justify-center gap-4">
      <h1 className="text-h1">Page not found</h1>
      <p className="text-muted">There is no page at this address.</p>
      <Button href="/">Back home</Button>
    </section>
  );
}

// Single-page site plus project detail routes; unknown paths get a 404.
export default function App() {
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-control focus:bg-surface focus:px-3 focus:py-2">
        Skip to content
      </a>
      <Navbar />
      <main id="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/projects/:slug" element={<ProjectDetail />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
