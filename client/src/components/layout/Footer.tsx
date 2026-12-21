import { Link } from 'react-router-dom';
import { profile } from '../../data/profile';
import { navLinks } from './navLinks';

export function Footer() {
  return (
    <footer className="container-x py-12">
      <div className="poster items-baseline">
        <p className="col-span-12 text-sm text-muted md:col-span-3">
          © {new Date().getFullYear()} {profile.name}
        </p>
        <ul className="col-span-12 flex flex-wrap gap-x-6 gap-y-2 md:col-span-9">
          {navLinks.map((l) => (
            <li key={l.href}>
              <Link to={l.href} className="inline-block py-1.5 text-sm text-muted hover:text-text">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
