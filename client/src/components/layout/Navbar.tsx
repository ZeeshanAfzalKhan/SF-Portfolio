import { Link } from 'react-router-dom';
import { useState } from 'react';
import { profile } from '../../data/profile';
import { ThemeToggle } from './ThemeToggle';
import { navLinks } from './navLinks';

/** Solid bar in the page colour: the name in the heading face, plain text links, text buttons. */
export function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-bg">
      <nav className="container-x flex h-16 items-center justify-between gap-4" aria-label="Main">
        <Link to="/#top" className="py-2 font-display text-sm sm:text-base">
          {profile.name}
        </Link>

        <ul className="hidden items-center gap-6 md:flex">
          {navLinks.map((l) => (
            <li key={l.href}>
              <Link to={l.href} className="inline-block py-2 text-sm text-muted hover:text-text hover:underline">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-1">
          <ThemeToggle />
          <button
            type="button"
            className="rounded-control px-3 py-2 text-sm text-muted hover:text-text md:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? 'Close' : 'Menu'}
          </button>
        </div>
      </nav>

      {open && (
        <ul id="mobile-nav" className="container-x flex flex-col gap-1 pb-4 md:hidden">
          {navLinks.map((l) => (
            <li key={l.href}>
              <Link to={l.href} onClick={() => setOpen(false)} className="block rounded-control px-2 py-2 text-muted hover:bg-surface hover:text-text">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}
