import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/**
 * Where the site's content comes from, imported as `@content`.
 *
 * Locally this folder sits next to the live site, and `../portfolio_data.json` is the
 * single source of truth, so it wins when it exists. On GitHub and Netlify there is no
 * parent folder, so the committed copy `./portfolio_data.json` is used instead.
 * src/content.test.ts fails if the two copies differ while both exist.
 */
const parent = fileURLToPath(new URL('../portfolio_data.json', import.meta.url));
const own = fileURLToPath(new URL('./portfolio_data.json', import.meta.url));

export const CONTENT_PATH = existsSync(parent) ? parent : own;
