import { Link } from 'react-router-dom';
import { profile } from '../../data/profile';
import { Badge } from '../ui/Badge';
import { navLinks } from './navLinks';

export function Footer() {
  return (
    <footer className="border-t border-line/10 py-10">
      <div className="container-x flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <p className="text-sm text-muted">
          © {new Date().getFullYear()} {profile.name}
        </p>
        <ul className="flex flex-wrap gap-x-5 gap-y-2">
          {navLinks.map((l) => (
            <li key={l.href}>
              <Link to={l.href} className="inline-block py-1.5 text-sm text-muted hover:text-text">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-muted">Built with</span>
          <Badge tone="sf">React</Badge>
          <Badge tone="mern">Node.js</Badge>
          <Badge>Tailwind</Badge>
        </div>
      </div>
    </footer>
  );
}
