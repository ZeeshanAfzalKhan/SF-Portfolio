import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'primary' | 'secondary';

// Controls share the 12px radius; no borders, no shadows, no gradients.
const base =
  'inline-flex items-center justify-center gap-2 rounded-control px-5 py-3 text-base font-bold transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60';
const variants: Record<Variant, string> = {
  primary: 'bg-sf text-on-accent hover:bg-sf/85',
  secondary: 'bg-surface text-text hover:text-sf',
};

type Common = { variant?: Variant; children: ReactNode; className?: string };

/** Renders an <a> when href is given, otherwise a <button>. */
export function Button(
  props: Common & (({ href: string } & AnchorHTMLAttributes<HTMLAnchorElement>) | ({ href?: undefined } & ButtonHTMLAttributes<HTMLButtonElement>)),
) {
  const { variant = 'primary', className = '', children, ...rest } = props;
  const cls = `${base} ${variants[variant]} ${className}`;
  if ('href' in rest && rest.href) {
    return (
      <a className={cls} {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}>
        {children}
      </a>
    );
  }
  return (
    <button className={cls} {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}>
      {children}
    </button>
  );
}
