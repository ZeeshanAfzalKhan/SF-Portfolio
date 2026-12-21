/** Section title in the three-column title slot of the poster grid. Plain label, no eyebrow, no divider. */
export function SectionHeading({ title, id }: { title: string; id?: string }) {
  return (
    <h2 id={id} className="poster-title text-h2">
      {title}
    </h2>
  );
}
