import { store } from './store';
import { buildingById } from './village';

/**
 * Deep-link / screenshot params, read once at startup:
 * `?autostart=1` skips the splash (startedAt 0 = the R3F clock's start),
 * `?select=<id>` preselects a building if the id exists.
 */
export function applyUrlParams(search: string): void {
  const params = new URLSearchParams(search);
  if (params.get('autostart') === '1') store.set({ started: true, startedAt: 0 });
  const id = params.get('select');
  if (id && buildingById(id)) store.set({ selected: id });
}
