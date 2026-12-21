/**
 * The one personal drawing on the site (Skills section): Salesforce and the MERN stack as two
 * planets on a shared orbit, with the two integration skills from the data file written on the
 * orbit that joins them. Static: nothing moves.
 */
export function OrbitDrawing({ top, bottom }: { top: string; bottom: string }) {
  return (
    <svg viewBox="0 0 480 240" className="block h-auto w-full max-w-[520px]" role="img" aria-labelledby="orbit-title orbit-desc">
      <title id="orbit-title">Salesforce and the MERN stack on one orbit</title>
      <desc id="orbit-desc">
        Two planets, Salesforce and the MERN stack, sit on the same orbit. The orbit is labelled {top} along the top and {bottom} along the
        bottom.
      </desc>
      <ellipse cx="240" cy="120" rx="176" ry="76" fill="none" stroke="rgb(var(--muted))" strokeWidth="1.5" strokeDasharray="2 6" strokeLinecap="round" />
      <text x="240" y="34" textAnchor="middle" fontSize="15" fontWeight="700" fill="rgb(var(--text))" className="font-sans">
        {top}
      </text>
      <text x="240" y="220" textAnchor="middle" fontSize="15" fontWeight="700" fill="rgb(var(--text))" className="font-sans">
        {bottom}
      </text>
      <circle cx="64" cy="120" r="54" fill="rgb(var(--accent-sf))" />
      <text x="64" y="125" textAnchor="middle" fontSize="14" fontWeight="700" fill="rgb(var(--on-accent))" className="font-sans">
        Salesforce
      </text>
      <circle cx="416" cy="120" r="54" fill="rgb(var(--accent-mern))" />
      <text x="416" y="125" textAnchor="middle" fontSize="14" fontWeight="700" fill="rgb(var(--on-accent))" className="font-sans">
        MERN stack
      </text>
    </svg>
  );
}
