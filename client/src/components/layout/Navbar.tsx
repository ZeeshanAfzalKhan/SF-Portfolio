import { motion, useScroll, useSpring } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ThemeToggle } from './ThemeToggle';
import { navLinks } from './navLinks';

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollYProgress } = useScroll();
  // Spring smooths the bar so it glides rather than jumping with each wheel tick.
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 40, restDelta: 0.001 });

  // Add a background once the page scrolls so text stays readable over content.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      // The border is always present (transparent at the top) so only its colour changes on scroll.
      // Adding it only when scrolled made it start from the default light-grey border colour, which flashed white.
      className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300 ${scrolled || open ? 'border-line/10 bg-bg/80 backdrop-blur-md' : 'border-transparent bg-transparent'}`}
    >
      {/* Thin scroll-progress line along the bottom edge of the navbar. */}
      <motion.div className="absolute inset-x-0 bottom-0 h-[2px] origin-left bg-accent" style={{ scaleX: progress }} aria-hidden />
      <nav className="container-x flex h-16 items-center justify-between" aria-label="Main">
        <Link to="/#top" className="py-2 font-mono text-sm font-medium">
          <span className="text-gradient">zeeshan</span>
          <span className="text-muted">.dev</span>
        </Link>

        <ul className="hidden items-center gap-6 md:flex">
          {navLinks.map((l) => (
            <li key={l.href}>
              {/* Animated gradient underline grows from the left on hover/focus. */}
              <Link
                to={l.href}
                className="relative inline-block py-2 text-sm text-muted transition-colors hover:text-text after:absolute after:bottom-1 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-accent after:transition-transform hover:after:scale-x-100 focus-visible:after:scale-x-100"
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            className="rounded-md border border-line/15 p-2 text-muted md:hidden"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </nav>

      {open && (
        <ul id="mobile-nav" className="container-x flex flex-col gap-1 pb-4 md:hidden">
          {navLinks.map((l) => (
            <li key={l.href}>
              <Link to={l.href} onClick={() => setOpen(false)} className="block rounded-md px-2 py-2 text-muted hover:bg-surface hover:text-text">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}
