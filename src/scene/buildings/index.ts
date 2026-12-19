import type { BuildingDef, BuildingKind } from '../../village';
import { Keep } from './Keep';
import { GuildHall } from './GuildHall';
import { ProjectWorkshop } from './ProjectWorkshop';
import { MessengerPost } from './MessengerPost';
import { SalesforceSpire } from './SalesforceSpire';
import { TrailheadLookout } from './TrailheadLookout';
import { TrophyMonument } from './TrophyMonument';
import { WebForge } from './WebForge';
import { Library } from './Library';

/**
 * One model per building kind, drawn in local space: base on y=0, front facing
 * local +Z, centred on the origin. The caller positions and rotates it.
 */
export const MODELS: Record<BuildingKind, (p: { def: BuildingDef }) => JSX.Element> = {
  keep: Keep,
  guild: GuildHall,
  workshop: ProjectWorkshop,
  post: MessengerPost,
  spire: SalesforceSpire,
  lookout: TrailheadLookout,
  monument: TrophyMonument,
  forge: WebForge,
  library: Library,
};
