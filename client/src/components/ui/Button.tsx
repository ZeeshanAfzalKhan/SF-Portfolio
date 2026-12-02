import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'primary' | 'ghost';

const base =
  'inline-flex items-center justify-center gap-2 rounded-md px-5 py-2.5 text-sm font-medium transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50';
const variants: Record<Variant, string> = {
  primary: 'bg-accent text-[rgb(var(--on-accent))] shadow-lg shadow-sf/20 hover:shadow-mern/30 hover:brightness-110',
  ghost: 'border border-line/15 text-text hover:border-sf/60 hover:text-sf',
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
