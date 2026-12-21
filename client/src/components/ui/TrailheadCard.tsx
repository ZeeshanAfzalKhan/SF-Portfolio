import { formatMonth } from '../../data/experience';
import { trailhead } from '../../data/profile';
import { TagList } from './TagList';

// International grouping (112,775) reads naturally for recruiters anywhere.
const nf = new Intl.NumberFormat('en-US');

/** Trailhead rank, totals and superbadges, from the snapshot in portfolio_data.json. */
export function TrailheadCard() {
  const stats = [
    { label: 'Rank', value: trailhead.rank },
    { label: 'Points', value: nf.format(trailhead.points) },
    { label: 'Badges', value: nf.format(trailhead.badges) },
    { label: 'Trails', value: nf.format(trailhead.trails) },
    { label: 'Superbadges', value: nf.format(trailhead.superbadgeCount) },
  ];

  return (
    <div>
      <h3 className="text-h3">Salesforce Trailhead</h3>
      <p className="mt-1 text-sm text-muted">
        From my public profile, as of {formatMonth(trailhead.asOf)}.{' '}
        <a href={trailhead.profileUrl} target="_blank" rel="noreferrer" className="text-sf underline">
          View profile
        </a>
      </p>

      <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-4">
        {stats.map((s) => (
          <div key={s.label}>
            <dt className="text-sm text-muted">{s.label}</dt>
            <dd className="text-h3 font-bold">{s.value}</dd>
          </div>
        ))}
      </dl>

      {trailhead.superbadges.length > 0 && (
        <>
          <p className="mt-5 text-sm text-muted">Earned superbadges</p>
          <TagList items={trailhead.superbadges} className="mt-2" />
        </>
      )}
    </div>
  );
}
