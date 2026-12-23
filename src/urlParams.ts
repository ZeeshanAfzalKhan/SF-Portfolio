import { select, store } from './store';
import { buildingById } from './village';

/**
 * Deep-link / screenshot params, read once at startup:
 * `?autostart=1` skips the splash (startedAt 0 = the R3F clock's start),
 * `?select=<id>` preselects a building if the id exists,
 * `?quickview=1` opens Quick View (for sharing the plain-text version),
 * `?nowebgl=1` forces the no-WebGL fallback page (for testing).
 */
export function applyUrlParams(search: string): void {
  const params = new URLSearchParams(search);
  if (params.get('autostart') === '1') store.set({ started: true, startedAt: 0 });
  const id = params.get('select');
  if (id && buildingById(id)) select(id);
  if (params.get('quickview') === '1') store.set({ quickView: true });
  if (params.get('nowebgl') === '1') store.set({ noWebGL: true });
}
