# 3D Village Portfolio Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A new, standalone portfolio in `Portfolio/3dportfolio/`. It is an explorable, cartoon, low-poly 3D village in the village-builder game genre, where each building opens one part of `portfolio_data.json`.

**Architecture:** Vite + React SPA. A full-screen React Three Fiber `<Canvas>` renders a floating island village built entirely from procedural primitives, with no model or texture files. A DOM HUD and side panels sit on top. One small module-level store (`useSyncExternalStore`) is shared by the scene and the DOM UI. Pure logic (layout, routing, camera math, formatting) lives in plain TS modules with unit tests. The visuals are checked with headless Edge screenshots.

**Tech Stack:** React 18.3, TypeScript (strict), Vite 5, three 0.170, @react-three/fiber 8.x, @react-three/drei 9.x, lucide-react, Vitest + jsdom + @testing-library/react.

**Spec:** None written. The user skipped the design step and asked straight for a plan, so the **Design** section below stands in for the spec. Content source: `Portfolio/portfolio_data.json`.

## Status — all tasks done (2026-12-24); see "Open decisions" before deploying

**Done and reviewed** on branch `feat/3d-village` in the `3dportfolio` git repo:

| Task | Commits | Review |
|---|---|---|
| 1. Scaffold, test harness, data helpers | `034461e` | clean |
| 2. Village layout, path network, scatter | `8e3a449` | clean (minor notes below) |
| 3. Store and camera math | `2f0fa07` | clean (minor notes below) |
| 4. Island environment | `427e863`, `78bb6d7` | clean after 1 fix round (shared clearance helpers) |
| 5. Building models and effects | `b0f724a`, `8da2c32` | clean after 1 fix round (models kept inside footprints) |
| 5A. Square island and courtyard | `e5709f1` | clean |
| 5B. Chunkier, painted building style | `fba67ba`, `878932b` | clean after 1 fix round (contact shadows travel with the buildings) |
| 5C. Remove the dirt paths (your request) | `5ebd822` | clean |
| 5D. Remove the courtyard path around the Keep (your request) | `f7eb35e` | clean |
| 6. Building intro, hover, click and labels | `0c0859b`, `0c544b3`, `1d87a98` | clean after 1 fix round, plus a controller fix so the intro plays at real speed on slow devices |
| 7. Camera rig | `103caee`, `36e931a` | clean after 1 fix round (re-select flies again; reframe on resize) |
| 8. Villagers | `9d55b34` | approved |
| 9. Splash and HUD | `fab638f`, `58dd3ff`, `6bdd693` | clean after 1 fix round (bottom row at mid widths; focus and hint polish) |
| 10. Building panels | `7489d89`, `614fb46` | clean after 1 fix round (Quick View reachable from the phone sheet) |
| 11. Quick View, fallback, keyboard access | `6305525`, `436fb64` | clean after 1 fix round (falls back to Quick View if the 3D chunks fail) |
| 12. Performance, polish, README | `f5b9ee3`, `ceb6778`, `2ffe042`, `0c91253`, `ec14917` | clean after 1 fix round (labels declutter; reload after context loss). Draw calls 574 → 440 (main pass 319 → 259) |
| 6A. One Project Workshop for all projects; Trophy Monument moved into view (your request) | `0277202`, `72b5731` | approved |

**You approved the look on 2026-12-19:** square island, chunkier painted buildings, everything on open grass with no visible paths.

`npm test` gives 25/25 passing (6 files), and `npx tsc --noEmit` is clean. The working tree is clean and there is no stash left.

**What you'd see now:** `npm run dev` then `/?autostart=1` shows the island: water, sand, foam, trees, rocks, flowers, windmill, dock and boat, and drifting clouds. **The buildings are not shown yet.** All nine models exist in `src/scene/buildings/`, but nothing places them until Task 6 adds the `<Building>` wrapper. Task 5's check screenshot, with the buildings temporarily placed, is `.superpowers/sdd/2026-12-16-3d-village-portfolio/shots/t5-fix-desktop.png`.

**Change of direction (2026-12-19):** after seeing the village, you said it doesn't yet look like a mobile strategy game. You chose (1) **chunkier, richer buildings** and (2) a **square island with a square courtyard** in place of the round ones. These became **Task 5A** (square base) and **Task 5B** (chunkier, painted building style), inserted before Task 6, and amendments A11–A13 below. As you asked, they are planned only; nothing has been built for them yet.

**To resume:** continue with **Task 5A**, then 5B (which pauses for your approval of the look), then Task 6, using subagent-driven development from `HEAD`. The ledger, task briefs, constraints, reviewer files and screenshots live in `.superpowers/sdd/2026-12-16-3d-village-portfolio/`. That folder is git-ignored, so it exists only on this machine.

**Shared modules added in Tasks 4–5** (later tasks should use these, not copies):
- `src/layout.ts`: `coast`, `polar`, `PATH_HALF_W`, `onLawn`, `onOpenLawn`, `WINDMILL`, `DOCK_ANGLE`.
- `src/paths.ts`: exports `distToSegment`.
- `src/urlParams.ts`: `applyUrlParams` (A3).
- `src/scene/parts.tsx`: adds `Many` (instanced repeats), `Windows`, `SlabRoof`, `Banner` and `phaseOf(id)` for deterministic phases. `Flag` and `Bob` take a `phase` prop.
- `src/scene/effects.tsx`: `Smoke`, `Embers`, `Sparkles`, `DustRing`.
- `src/scene/buildings/index.ts`: `MODELS`.

**Amendments made while running (these override the task text below):**
- **A1:** `rng` lives in `src/rng.ts` and `src/scene/materials.ts` re-exports it. Pure modules import from `src/rng.ts`.
- **A2:** For more than 4 projects, huts alternate between r=11.5 and r=14.2 (not 13.8) on the 52→102° arc. With 4 or fewer, the layout matches the table.
- **A3:** The URL params `?autostart=1` and `?select=<id>` move from Task 9 to **Task 4**, as `src/urlParams.ts` → `applyUrlParams(search: string): void`, called once in `main.tsx`. `autostart` sets `started: true, startedAt: 0` (seconds on the R3F clock); `select` sets `selected` if `buildingById(id)` exists. It has a unit test. Task 9 only consumes it.
- **A4:** Panel files export `<Name>Panel`: `AboutPanel`, `ExperiencePanel`, `ProjectPanel`, `ContactPanel`, `SalesforcePanel`, `TrailheadPanel`, `AchievementsPanel`, `WebSkillsPanel`, `EducationPanel`.
- **A5:** `hasWebGL()` returns false when `typeof WebGL2RenderingContext === 'undefined'`, before calling `getContext`. This keeps the jsdom test output clean.
- **A6:** The tsconfig `lib` is ES2020, so use `arr[arr.length - 1]` rather than `.at(-1)` in tests.
- **A7:** `framingDistance(aspect) = min(40 · max((16/9)/aspect, 1)^0.75, 60)`, so every portrait screen gets 60. A phone won't fit the whole 38-unit island in its first view. Task 12's mobile screenshot decides whether to retune this.
- **A8:** Commit messages carry no `Co-Authored-By` trailer (your standing rule).
- **A9:** The Guild Hall base is 4.38×2.78, not 4.4×2.8. At the exact size its corners reach 2.608, past its 2.6 footprint, and the footprint wins because it drives the hover ring and the door positions.
- **A11:** Square base (Task 5A). The island becomes a 34×34 rounded-corner square (`ISLAND_HALF = 17`, `CORNER_R = 3.5`) with a gently wobbling edge, and the plaza becomes a square courtyard (`PLAZA_HALF_IN = 3.8`, `PLAZA_HALF_OUT = 5.2`). Every "radius 17" or "plaza ring" mention elsewhere in this plan now means these squares, and code uses `onIsland()` instead of radius checks. The Keep's rotation becomes 0.
- **A12:** Richer style (Task 5B). Buildings and decor move from flat cel-shaded `MeshToonMaterial` to `MeshStandardMaterial` with deterministic, code-generated painted textures (stone, planks, shingles, plaster), bevelled edges, chunkier proportions, warmer light, contact shadows and a gentle glow. Textures generated in code are allowed; the "no external textures" rule still stands. The Canvas may drop `flat` for ACES tone mapping if the screenshots look better.
- **A13:** New dependency `@react-three/postprocessing ^2.16.3`, used for bloom and vignette, which are turned off on touch devices and when performance drops.
- **A16:** The intro runs on its own clock: the sum of frame times, each capped at 0.25 s, from the first frame after `started`. A loading freeze pauses the drop-in instead of skipping it, and slow devices still play it at real speed. **Task 9's Enter button only sets `started: true`**; nothing reads `startedAt` any more. Under reduced motion there is no drop, squash or sparkle burst (R14).
- **A17:** All projects live in one **Project Workshop** (kind `workshop`, id `workshop`, tag "N projects", one pennant per project). There are no huts, and no `projectIndex` or `layoutProjects`. The Trophy Monument stands at r 9.5 / 80°, visible from the home view (`hiddenBehindKeep` helper in camera.ts).
- **A14:** No visible paths (Tasks 5C and 5D, your request). The dirt strips and the courtyard paving and curbs are removed. The invisible walking lanes (`pathSegments`, `PATH_HALF_W`), the plaza clearance and the walk ring (`PLAZA_HALF_*`) stay, so trees keep those areas open and villagers (Task 8) walk across grass.
- **A15:** Contact shadows are rendered by `GroundShadows({ items })` from `src/scene/props.tsx` for the buildings actually mounted, never from World.tsx. Task 6's building layer renders it.
- **A10:** Every building model fits inside its `footprint` in plan view and stays below its label `height`. The Guild Hall (2.594/2.6) and huts (1.397/1.4) have almost no margin, so re-measure after any change to them.

**Minor review notes, not yet fixed** (fold into Task 12 or ignore):
- The `scatter` test doesn't assert the 1.1 clearance from paths or the `minGap` spacing.
- `paths.ts` has a range guard that can never fire (around line 52).
- The `focusPose` test checks only the sign of the panel offset, not its size. The code's maths were hand-checked as correct (2.50 world units at 1440×900, 2.95 at 390×844).
- `rightOf()` returns a zero vector for a straight-down camera, which can't happen with the current polar limits.
- `scatter()` in `paths.ts` keeps its own clearance logic, separate from `layout.onOpenLawn`.
- No test pins the 70 trees, 120 flowers and 200 grass tufts for 1, 3 or 6 projects. Filtering can leave slightly fewer flowers and tufts.
- `Clouds.tsx` creates about 30 separate sphere geometries where one shared geometry would do.
- The boat, grass patches and the shared tinted material are never disposed. That only matters if the Scene can remount; Task 11's Quick View toggle should not unmount it.
- `Flag` recomputes normals every frame, which allocates a few small objects per flag (trivial).
- `hashSeed`/`phaseOf` would sit more naturally in `src/rng.ts`. `Flag` and `Banner` have `rotation` props nothing uses.
- Ambient motion (water, clouds, windmill, boat, smoke) keeps running under reduced motion. The constraint only covers the intro, the camera and the villagers.

## Global Constraints

- All content is read from `../portfolio_data.json` (the root copy), imported directly. Never copy it and never invent facts, numbers or clients.
- Do not show the phone number. It was removed from the live site in commit `02a045b`.
- Do not show `achievementAreasForCaseStudies`, since unfinished case studies are hidden on the live site.
- Use the genre only, with original art: no Clash of Clans names, characters, building designs, UI art, sounds or logos. Building names come from the table below.
- No external 3D models, textures or audio. Everything is built from three.js primitives, ExtrudeGeometry, LatheGeometry and CapsuleGeometry.
- Pinned versions: `react ^18.3.1`, `@react-three/fiber ^8.17.10` (v9 needs React 19), `@react-three/drei ^9.117.3`, `three ^0.170.0`.
- Do not modify anything in `Portfolio/portfolio/` (the live site).
- Resume link: `/Zeeshan_Afzal_Khan_Resume.pdf` (already copied into `3dportfolio/public/`).
- A plain-text "Quick View" of all content is always one click away and is the automatic fallback when WebGL is unavailable.
- Respect `prefers-reduced-motion`: no drop-in intro, instant camera moves, villagers stand still.
- Fonts: `Lilita One` (headings, labels, buttons) and `Nunito` 500/700/800 (body), from Google Fonts.
- Canvas `dpr={[1, 1.75]}`, `flat` (no tone mapping, so the cartoon colours stay vivid), soft shadows. *(A12: Task 5B may switch to ACES tone mapping.)*

## Design

**Look.** *(Updated by A11/A12: the island and plaza are square, and the buildings are chunkier with painted textures; see Tasks 5A and 5B.)* A round floating island (radius 17, wobbly coastline) with a grass top, dirt sides, a rocky underside, a sand rim and low-poly animated water reaching into sky-blue fog (`#9fdcff`). Materials are cel-shaded `MeshToonMaterial` with a 3-tone gradient map. Palette: grass `#78c850`, stone `#d8d2c6`, wood `#a86d3f`, roof red `#e0503c`, roof blue `#2f86d8`, plus the user's accents, Salesforce blue `#00a1e0` and teal `#00d1b2`, on banners, the spire and the HUD. The HUD is chunky and game-like: wood headers `#7a4a26`, parchment bodies `#fdf3dc`, thick dark outlines `#3b2414`, and green press-down buttons `#6cc04a`.

**Buildings → content** (the camera looks in from the +x/+z corner, so the front holds the key content):

| id | Building | Placement (radius, angle°) | Panel content |
|---|---|---|---|
| `keep` | The Keep (castle, center) | 0, 0 (faces 45°) | name, roleFraming, bio, location, current client projects (`experience[0].projects`), links (GitHub, LinkedIn, dev.to, Trailhead, Resume) |
| `guild` | Guild Hall | 9.5, 10 | `experience[]` timeline: role, company, date range, bullets, client chips |
| `project-i` | Project Hut ×N | 11.5, 52→102 spread (alternating with r=14.2 if N>4, A2) | one project: stack chips, description, problem, outcome, overview, features, GitHub/Live links, prev/next |
| `post` | Messenger Post | 10, 128 | email (mailto + copy), LinkedIn, GitHub, dev.to, location |
| `spire` | Salesforce Spire | 9.5, 165 | `skills.salesforce` chips + `integrationAndArchitecture` cards |
| `lookout` | Trailhead Lookout | 11.5, 205 | rank, points, badges, trails, superbadges list, "as of" date, profile link; certifications only if non-empty |
| `monument` | Trophy Monument | 9.5, 245 | `achievements[]` |
| `forge` | Web Forge | 9.5, 285 | MERN stack, languages, databases, tools & platforms chip groups |
| `library` | Library | 10.5, 325 | `education[]` cards + `coreCsConcepts` chips |

Each label tag is computed from the data, never invented: "2 roles", "16 skills", "Ranger", "3 achievements".

**Life and animation.** On "Enter village", the camera swoops in from high above and the buildings drop in one after another (bounce, squash, dust ring). After that, flags ripple, smoke rises from the Keep and the Forge, sparks float above the forge, a cloud bobs and a crystal spins over the spire, a trophy turns on the monument, a paper plane circles the post, a windmill turns, a boat bobs at the dock, clouds drift and cast moving shadows, water waves and the foam ring pulses, and 6 villagers walk between buildings along the paths. On hover: a gold pulsing ring and an enlarged label. On click: squash-stretch, a sparkle burst, and the camera glides to the building while the panel slides in.

**Controls.** Drei `MapControls`: drag to pan, scroll/pinch to zoom (12–60), right-drag/two-finger to rotate, polar angle 0.5–1.1 rad, target clamped inside the island. A bottom dock of building buttons gives keyboard and touch access. Esc closes the panel.

**HUD.** Splash ("Zeeshan's Dev Village", roleFraming, Enter / Quick View). Top-left: player card (initials shield, name, title). Top-right: Trailhead resource bars that count up (points, badges, trails, superbadges) and open the Lookout. Bottom-left: Quick View and Resume. Bottom-center: building dock. A first-visit hint toast shows for 6 s.

## Already on disk (as of the pause after Task 5)

Config and assets: `package.json` (with vitest, jsdom and @testing-library/react), `vitest.config.ts`, `vite.config.ts` (allows serving `..`), `tsconfig.json`, `index.html`, `.gitignore`, `.gitattributes`, `public/favicon.svg`, `public/Zeeshan_Afzal_Khan_Resume.pdf`, and `node_modules` (installed).

Source and tests:
- `src/data.ts` + `src/data.test.ts`
- `src/rng.ts`
- `src/village.ts` + `src/village.test.ts`
- `src/paths.ts` + `src/paths.test.ts`
- `src/store.ts`
- `src/camera.ts` + `src/camera.test.ts`
- `src/layout.ts` + `src/layout.test.ts`, `src/urlParams.ts` + `src/urlParams.test.ts`
- `src/main.tsx`, `src/App.tsx` (renders `<Scene/>` only), `src/styles.css`
- `src/scene/`: `materials.ts`, `parts.tsx`, `effects.tsx`, `Scene.tsx`, `World.tsx`, `Island.tsx`, `Water.tsx`, `Nature.tsx`, `Decor.tsx`, `Clouds.tsx`, and `buildings/` (9 models + `index.ts`). All reviewed.

`npm run dev` renders the island only; buildings appear once Task 6 places them.

## Review Focus

1. **Projects with missing fields** (Uber Clone has no `liveDemo`, `overview` or `features`): the panel and Quick View leave those sections out. No "undefined", empty headings or dead buttons. Test in Task 10.
2. **The project count changes** (1, 3 or 6 projects): huts never overlap each other or another building. Test in Task 2.
3. **Dragging the map and releasing over a building** must not open it. Only a pointer movement of 6 px or less counts as a click. Test in Task 3.
4. **No WebGL** (old device, blocked GPU, jsdom): the app shows Quick View with every section instead of a blank screen. Test in Task 11.
5. **Portrait phone (390×844):** the first view frames the whole island, the panel is a bottom sheet, and the camera shifts so the chosen building sits above the sheet. Tests in Task 3, plus a screenshot in Task 12.

---

### Task 1: Scaffold, test harness and data helpers — DONE (`034461e`)

**Files:**
- Modify: `package.json` (add devDeps `vitest ^2.1.0`, `jsdom ^25.0.0`, `@testing-library/react ^16.0.0`, script `"test": "vitest run"`)
- Create: `vitest.config.ts` (environment `jsdom`, `server.fs.allow: ['..']`)
- Verify: `src/data.ts`
- Test: `src/data.test.ts`

**Interfaces:**
- Produces: `data: PortfolioData`, `formatMonth(v?: string): string`, `formatRange(start?: string, end?: string): string`, `shortProjectName(name: string): string`, `initials: string`, `firstName: string`, and the types `Project`, `Experience`, `Education`, `Feature`, `PortfolioData`.

- [x] **Step 1: Write the failing tests**

```ts
test('formatMonth', () => {
  expect(formatMonth('2026-07')).toBe('Jul 2026');
  expect(formatMonth('')).toBe('Present');
  expect(formatMonth(undefined)).toBe('Present');
});
test('formatRange', () => {
  expect(formatRange('2026-01', '2026-06')).toBe('Jan 2026 – Jun 2026');
  expect(formatRange(undefined, '2021-04')).toBe('Apr 2021');
});
test('shortProjectName', () => {
  expect(shortProjectName('Memoir – A Daily Journal')).toBe('Memoir');
  expect(shortProjectName('Portfolio with Dashboard')).toBe('Portfolio with Dashboard');
});
test('identity comes from the JSON', () => {
  expect(initials).toBe('ZK');
  expect(firstName).toBe('Zeeshan');
  expect(data.projects.length).toBeGreaterThan(0);
});
```

- [x] **Step 2:** Run `npm install && npm test`. Expected: the tests fail if `data.ts` doesn't match, and pass otherwise. Fix `data.ts` until they pass.
- [x] **Step 3:** Run `npx tsc --noEmit`. Expected: no errors.
- [x] **Step 4: Commit.** Run `git init` in `3dportfolio/`, add a `.gitignore` (`node_modules`, `dist`), then commit with "chore: scaffold 3D village portfolio".

### Task 2: Village layout, path network and scatter — DONE (`8e3a449`)

**Files:**
- Verify: `src/village.ts`
- Create: `src/paths.ts`
- Test: `src/village.test.ts`, `src/paths.test.ts`

**Interfaces:**
- Consumes: `data`, `shortProjectName` (Task 1).
- Produces (village.ts): `BuildingKind`, `BuildingDef { id, kind, name, tag, x, z, rotation, footprint, height, projectIndex? }`, `buildings: BuildingDef[]`, `buildingById(id: string | null): BuildingDef | null`, `doorPoint(b): [number, number]`, `destinations: BuildingDef[]`, and the constants `ISLAND_RADIUS=17`, `PLAZA_INNER=3.8`, `PLAZA_OUTER=5.2`, `PLAZA_WALK=4.5`. To make overlap testable, extract `layoutProjects(n: number): Array<{x:number; z:number}>`.
- Produces (paths.ts): `pathSegments(): Array<{from:[number,number]; to:[number,number]}>` (plaza edge → each door), `routeBetween(a: BuildingDef, b: BuildingDef): Array<[number, number]>`, `scatter(count: number, seed: number, minGap: number): Array<[number, number]>` (tree, rock and flower spots).

- [x] **Step 1: Write the failing tests**

```ts
test.each([1, 3, 6])('%i project huts never overlap anything', (n) => {
  const fixedBuildings = buildings.filter(b => b.kind !== 'hut');
  const all = [...fixedBuildings, ...layoutProjects(n).map(p => ({ ...p, footprint: 1.4 }))];
  for (const a of all) for (const b of all) if (a !== b)
    expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeGreaterThan(a.footprint + b.footprint + 0.5);
});
test('every building sits inside the island', () => {
  for (const b of buildings) expect(Math.hypot(b.x, b.z) + b.footprint).toBeLessThan(ISLAND_RADIUS - 1);
});
test('one hut per project, labels from data', () => {
  expect(buildings.filter(b => b.kind === 'hut')).toHaveLength(data.projects.length);
  expect(buildingById('guild')!.tag).toBe(`${data.experience.length} roles`);
});
test('route walks around the Keep, never through it', () => {
  const r = routeBetween(buildingById('forge')!, buildingById('post')!);
  expect(r[0]).toEqual(doorPoint(buildingById('forge')!));
  expect(r.at(-1)).toEqual(doorPoint(buildingById('post')!));
  for (const [x, z] of r) expect(Math.hypot(x, z)).toBeGreaterThan(PLAZA_INNER);
});
test('scatter avoids buildings, paths, plaza and the coast, and is deterministic', () => {
  const pts = scatter(70, 7, 1.1);
  expect(pts).toEqual(scatter(70, 7, 1.1));
  for (const [x, z] of pts) {
    const r = Math.hypot(x, z);
    expect(r).toBeGreaterThan(PLAZA_OUTER + 0.5);
    expect(r).toBeLessThan(ISLAND_RADIUS - 1.5);
    for (const b of buildings) expect(Math.hypot(x - b.x, z - b.z)).toBeGreaterThan(b.footprint + 1.2);
  }
});
```

- [x] **Step 2:** Run `npm test`. Expected: the paths and `layoutProjects` tests fail.
- [x] **Step 3: Implement.** `routeBetween` goes: door A → plaza point at A's angle (radius `PLAZA_WALK`) → arc along the shorter direction in ≤10° steps → plaza point at B's angle → door B. Angles use `Math.atan2(x, z)`. `scatter` uses the seeded `rng(seed)` from `materials.ts`, rejection sampling with a 2000-try cap, and also rejects points within 1.1 of any `pathSegments()` segment and within `minGap` of each other.
- [x] **Step 4:** Run `npm test`. Expected: PASS.
- [x] **Step 5: Commit:** "feat: village layout and path network".

### Task 3: Store and camera math — DONE (`2f0fa07`)

**Files:**
- Verify: `src/store.ts`
- Create: `src/camera.ts`
- Test: `src/camera.test.ts`

**Interfaces:**
- Produces (store.ts): `State { selected, hovered, started, startedAt, quickView }`, `store.get/set/subscribe`, `useStore(selector)`, `prefersReducedMotion(): boolean`.
- Produces (camera.ts):
  - `HOME_DIR = normalize(1, 1.1, 1)`, `framingDistance(aspect: number): number`, which is 40 at 16:9 and grows for narrow screens, clamped to 60.
  - `focusPose(b: BuildingDef, camDir: Vec3, fovDeg: number, viewport: {w:number; h:number}): { target: Vec3; position: Vec3 }`. Distance is 24 for the Keep and 17 otherwise. When `w >= 900`, the side panel is 420 px wide and the target shifts along camera-right so the building is centred in the uncovered area. When `w < 900`, the bottom sheet covers 55% of the height and the target shifts along negative screen-up so the building sits in the top 45%.
  - `isClick(deltaPx: number): boolean`, true when the movement is 6 px or less.
  - `clampTarget(t: Vec3, maxR = 16): Vec3`.
  - `Vec3 = [number, number, number]`, so the module has no three.js dependency and is testable, plus the helpers `sub(a, b)`, `dot(a, b)`, `rightOf(camDir)` and `screenUpOf(camDir)` (all on `Vec3`).

- [x] **Step 1: Write the failing tests**

```ts
test('isClick', () => { expect(isClick(0)).toBe(true); expect(isClick(6)).toBe(true); expect(isClick(7)).toBe(false); });
test('portrait frames wider than landscape', () => {
  expect(framingDistance(16 / 9)).toBeCloseTo(40, 0);
  expect(framingDistance(390 / 844)).toBeGreaterThan(framingDistance(16 / 9));
  expect(framingDistance(0.2)).toBeLessThanOrEqual(60);
});
test('desktop focus shifts target to camera-right, mobile shifts it down', () => {
  const b = buildingById('forge')!;
  const desk = focusPose(b, HOME_DIR, 35, { w: 1440, h: 900 });
  const mob = focusPose(b, HOME_DIR, 35, { w: 390, h: 844 });
  // project (target - building) onto camera-right / screen-up and assert sign
  expect(dot(sub(desk.target, [b.x, 0, b.z]), rightOf(HOME_DIR))).toBeGreaterThan(0);
  expect(dot(sub(mob.target, [b.x, 0, b.z]), screenUpOf(HOME_DIR))).toBeLessThan(0);
});
test('clampTarget keeps the view over the island', () => {
  expect(Math.hypot(...clampTarget([30, 0, 0]).filter((_, i) => i !== 1) as [number, number])).toBeCloseTo(16);
});
```

- [x] **Step 2:** Run `npm test`. Expected: FAIL (`camera.ts` missing).
- [x] **Step 3: Implement `camera.ts`.** The world shift for the panel is `(2·d·tan(fov/2)·aspect) · (panelW/2) / w`.
- [x] **Step 4:** Run `npm test`. Expected: PASS.
- [x] **Step 5: Commit:** "feat: store and camera math".

### Task 4: Island environment — DONE (`427e863`, `78bb6d7`)

**Files:**
- Verify: `src/scene/materials.ts` (`C` palette, `toon()`, `toonUnique()`, `rng()`, `coast(angle)`), `src/scene/parts.tsx` (`Box`, `Cyl`, `Cone`, `Ball`, `Dome`, `Roof`, `Flag`, `Spin`, `Bob`)
- Create: `src/scene/Island.tsx` (terrain, beach, foam ring, plaza, path strips), `src/scene/Water.tsx`, `src/scene/Nature.tsx` (instanced trees, rocks, flowers, grass tufts), `src/scene/Decor.tsx` (windmill at r14.8/350°, dock and bobbing boat at 35°, from r16.8 outward), `src/scene/Clouds.tsx`, `src/scene/World.tsx` (lights, fog, background, composes everything), `src/scene/Scene.tsx` (`<Canvas>`), `src/main.tsx`, `src/App.tsx` (minimal: renders `<Scene/>`), `src/styles.css` (full-viewport reset: html/body/#root at 100% height, no margin, overflow hidden, background `#9fdcff`, Nunito), `src/urlParams.ts` + `src/urlParams.test.ts` (A3)

**Interfaces:**
- Consumes: `pathSegments`, `scatter` (Task 2); `coast`, `toon`, `C` (materials); `HOME_DIR`, `framingDistance` (Task 3) for the initial camera position.
- Produces: `<Scene />`, which takes no props and reads the store. `World.tsx` is where later tasks add `<Buildings/>`, `<Villagers/>` and `<CameraRig/>`. Also produces `applyUrlParams(search: string): void` (A3), which unit-tests before anything is rendered.

- [x] **Step 1: Build the terrain.** The grass and dirt layer is `CylinderGeometry(17, 15.5, 1.2, 64)` with materials `[dirt, grass, dirt]` and its top at y=0. Below it, the underside is `CylinderGeometry(15.5, 11, 3, 64)` in rock colour. The sand rim is `CylinderGeometry(18.2, 18.6, 0.6, 64)` with its top at y=-0.45. All three have their vertex x/z scaled by `coast(atan2(z, x))`. The foam is a `RingGeometry(18.4, 19.2, 64)` with the same coast noise and pulsing opacity.
- [x] **Step 2: Build the water.** `PlaneGeometry(140, 140, 70, 70)` at y=-0.6 with `MeshStandardMaterial({ color:'#3fb7e8', flatShading:true, roughness:0.3, transparent:true, opacity:0.92 })`. Each frame, displace local z by `sin(x·0.35+t)·0.12 + cos(y·0.3+1.3t)·0.1`. Flat shading derives normals in the shader, so don't call `computeVertexNormals`.
- [x] **Step 3: Lay out the plaza and paths.** The plaza is a `RingGeometry(PLAZA_INNER, PLAZA_OUTER, 48)` at y=0.02 in `C.plaza`. Each path is a box `[1.3, 0.06, L]` at y=0.04 in `C.path`, one per `pathSegments()` entry.
- [x] **Step 4: Add nature.** Use drei `<Instances>`: 70 trees from `scatter(70, 7, 1.1)` (cylinder trunk + 2 stacked cones, random scale 0.8–1.3), 25 rocks (dodecahedrons, some placed on the sand rim and in the water), 120 flowers and 200 grass tufts (tiny cones).
- [x] **Step 5: Add the sky and lights.** Background and `Fog('#9fdcff', 45, 110)`; `hemisphereLight('#ffffff', C.grass, 1)`; `directionalLight` at (18, 30, 10), intensity ≈2.6, `castShadow`, mapSize 2048, shadow camera ±24, near 1, far 80. Add 6 cloud clusters of 4–6 spheres each at y 14–18, drifting +x and wrapping at ±40, with `castShadow`.
- [x] **Step 6: Set up the canvas.** `<Canvas shadows flat dpr={[1, 1.75]} camera={{ fov: 35, position: [22, 24, 22] }}>` plus drei `MapControls` (a placeholder; Task 7 owns the final settings).
- [x] **Step 7: Verify.** Run `npm run build && npx vite preview --port 4173`, then:
  `"/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" --headless=new --use-angle=swiftshader --enable-unsafe-swiftshader --window-size=1440,900 --virtual-time-budget=6000 --screenshot="$SCRATCH/island.png" http://localhost:4173/`
  Expected: an island with a wobbly coast, sand rim, waves fading into fog, trees clear of the paths and plaza, visible shadows. Read the PNG and fix anything that looks wrong.
- [x] **Step 8: Commit:** "feat: island environment".

### Task 5: Building models — DONE (`b0f724a`, `8da2c32`)

**Files:**
- Create: `src/scene/effects.tsx` (`Smoke`, `Embers`, `Sparkles`, `DustRing`), and `src/scene/buildings/{Keep,GuildHall,ProjectHut,MessengerPost,SalesforceSpire,TrailheadLookout,TrophyMonument,WebForge,Library}.tsx`, plus `src/scene/buildings/index.ts` exporting `MODELS: Record<BuildingKind, (p: { def: BuildingDef }) => JSX.Element>`

**Interfaces:**
- Consumes: `parts.tsx` primitives, `C`, `toon`, `toonUnique`.
- Produces: `MODELS`; `<Sparkles trigger={number} />` (a burst of 14 gold octahedrons, 0.8 s); `<DustRing trigger={number} radius={number} />`.

Every model sits on y=0, faces local +Z, fits within its `footprint` and stays below its `height`.

- [x] **Step 1: Model the Keep.** Stone plinth 5×0.6×5; walls 4×2.2×4 with crenellations every 0.8; 4 corner towers (cyl r0.6–0.7, h3.4, blue cone roofs); a central tower (cyl r1.1–1.25, h3, 10 segments) with a red cone roof and a pole and flag (`C.sfBlue`) at y≈8.4; a door, glowing windows (`C.glow` emissive), and a smoke puff off a side tower.
- [x] **Step 2: Model the Guild Hall and Project Huts.** Guild Hall: a timber hall 4×1.8×2.4 on a 4.4×0.4×2.8 base, a navy gable roof turned 90°, 4 porch pillars and two hanging banners (`sfBlue`, `teal`). Hut: plaster walls 1.8×1.2×1.6, a gable roof coloured by `projectIndex` from `[roofRed, roofBlue, '#8a5cc7', '#e9a93b', roofTeal]`, a door, a glowing window and a little signpost.
- [x] **Step 3: Model the Messenger Post and Salesforce Spire.** Post: a small booth, a blue mailbox on a post with a red flag, and a paper plane (a flattened 3-sided cone) circling at r2, y2.5, facing its direction of travel. Spire: an octagonal base, a white tower (r0.9–1.1, h4.5) with `sfBlue` bands, a balcony, a blue cone roof, a spinning teal emissive crystal on the tip and a bobbing cloud above it.
- [x] **Step 4: Model the Lookout, Monument, Forge and Library.** Lookout: 4 wooden legs h3, braces, a platform at y3.1 with a railing, a 4-sided cone roof, a green flag (`#2e844a`) and a ladder. Monument: 3 stepped plinths, a marble pillar and a gold trophy (LatheGeometry profile plus 2 torus handles) turning slowly, with 3 orbiting gold stars. Forge: a plaster and timber workshop, a red gable roof, a stone chimney with `Smoke` and `Embers`, a glowing orange window, an anvil and barrels. Library: a round body (r1.4, h2, 16 segments), 8 columns, a cornice, a teal dome (`Dome`) and a gold finial.
- [x] **Step 5: Verify.** Temporarily render all models in `World.tsx`, take a screenshot as in Task 4, and check that each one is recognisable, in proportion and inside its footprint. Revert the temporary render.
- [x] **Step 6: Commit:** "feat: building models and effects".

### Task 5A: Square island and square plaza (added 2026-12-19, A11)

The user wants the base to read like a strategy-game board: a square island with a square courtyard around the Keep. The camera looks in from the 45° corner, so the square shows on screen as a diamond.

**Files:**
- Modify: `src/village.ts`. Replace `ISLAND_RADIUS`, `PLAZA_INNER`, `PLAZA_OUTER` and `PLAZA_WALK` with `ISLAND_HALF = 17` (half the side of the grass slab, 34×34), `CORNER_R = 3.5`, `PLAZA_HALF_IN = 3.8`, `PLAZA_HALF_OUT = 5.2` and `PLAZA_WALK_HALF = 4.5`. Building positions stay as they are (polar placements). The Keep's `rotation` becomes `0` so it sits square in the courtyard.
- Modify: `src/layout.ts`. Remove `coast`. Add `roundedSquareSdf(x, z, half, r): number` (signed distance, negative inside), `edgeWobble(x, z): number` (a small deterministic edge noise, |value| ≤ 0.35), `onIsland(x, z, margin = 0): boolean`, `islandOutline(offset: number, segments: number): Pt[]` (the wobbly rounded-square outline grown by `offset`, used to build geometry) and `squareEdgeDistance(dx, dz, half): number` (distance from the centre to a square's edge along a unit direction). `onLawn` and `onOpenLawn` switch to `onIsland` and the square plaza. Check that `WINDMILL` still sits inside the island. `DOCK_ANGLE` stays at 35°; the dock now starts where that direction meets the island edge.
- Modify: `src/paths.ts`. `pathSegments` starts each path on the plaza's outer square edge (`squareEdgeDistance` with `PLAZA_HALF_OUT`). `routeBetween` walks around the square ring at `PLAZA_WALK_HALF`, rounding its corners, instead of along an arc. `scatter` keeps points on the island (margin 1.5) and outside the plaza square (+0.5).
- Modify: `src/scene/Island.tsx`. Build the grass slab, the tapering rocky underside, the sand rim and the foam band from `islandOutline` with `ExtrudeGeometry`/`ShapeGeometry`. The underside uses a smaller outline. The rim and foam use positive offsets (about +1.2 and +1.6). The plaza becomes a square courtyard ring with stone curbs on both edges. Path strips keep `PATH_HALF_W`.
- Modify: `src/scene/Water.tsx` (shallows tint uses `roundedSquareSdf`), `src/scene/Nature.tsx`, `src/scene/Decor.tsx`, and `src/scene/materials.ts` (remove the `coast` re-export).
- Test: update `src/village.test.ts`, `src/paths.test.ts` and `src/layout.test.ts`.

**Interfaces:**
- Produces the constants and functions above. Later tasks use `onIsland` in place of any radius check, and `PLAZA_HALF_*` in place of the plaza radii.

- [ ] **Step 1: Update the tests first (RED).**

```ts
test('every building sits on the island', () => {
  for (const b of buildings) expect(onIsland(b.x, b.z, b.footprint + 1)).toBe(true);
});
test.each([1, 3, 6])('%i huts stay on the island', (n) => {
  for (const p of layoutProjects(n)) expect(onIsland(p.x, p.z, 1.4 + 1)).toBe(true);
});
test('square island with rounded corners', () => {
  expect(onIsland(15, 0)).toBe(true);
  expect(onIsland(0, -15)).toBe(true);
  expect(onIsland(18, 0)).toBe(false);
  expect(onIsland(16.5, 16.5)).toBe(false);          // the corner is rounded off
  for (const [x, z] of islandOutline(0, 256)) expect(Math.max(Math.abs(x), Math.abs(z))).toBeLessThanOrEqual(ISLAND_HALF + 0.4);
});
test('paths start on the plaza square edge', () => {
  for (const s of pathSegments()) expect(Math.max(Math.abs(s.from[0]), Math.abs(s.from[1]))).toBeCloseTo(PLAZA_HALF_OUT, 1);
});
test('routes go around the courtyard, never through it', () => {
  const r = routeBetween(buildingById('forge')!, buildingById('post')!);
  for (const [x, z] of r) expect(Math.max(Math.abs(x), Math.abs(z))).toBeGreaterThan(PLAZA_HALF_IN);
});
test('scatter stays on the island and off the plaza', () => {
  for (const [x, z] of scatter(70, 7, 1.1)) {
    expect(onIsland(x, z, 1.5)).toBe(true);
    expect(Math.max(Math.abs(x), Math.abs(z))).toBeGreaterThan(PLAZA_HALF_OUT + 0.5);
  }
});
```

  Keep the existing overlap, door-point, determinism and `onOpenLawn` tests, adapted to the new names.
- [ ] **Step 2:** Run `npm test`. Expected: FAIL on the new names.
- [ ] **Step 3: Implement** the layout, paths and village changes until `npm test` and `npx tsc --noEmit` pass.
- [ ] **Step 4: Rebuild the island visuals.** The coast is a rounded square with a gentle wobble, the sand rim and foam follow it, and trees, rocks, flowers, tufts and grass patches all stay on the lawn. Rocks in the water sit just outside the new rim.
- [ ] **Step 5: Verify.** Take 1440×900 and 390×844 `?autostart=1` screenshots, and one with the buildings placed temporarily (as in Task 5 Step 5; revert afterwards). Expected: a diamond-shaped board on screen with a square courtyard, straight paths to each door, nothing hanging off an edge, and buildings clear of the plaza and the coast. Note in the report how much of the board the home view shows; Task 7 decides the final first view.
- [ ] **Step 6: Commit:** "feat: square island and courtyard".

### Task 5B: Chunkier, richer buildings (added 2026-12-19, A12–A13)

The user feels the village doesn't yet read like a mobile strategy game, and chose "chunkier, richer buildings". Push all nine buildings, plus the windmill, dock and boat, toward that genre look. This is still **original art**: no Clash of Clans building designs, characters or UI.

**Files:**
- Create: `src/scene/textures.ts`. Deterministic `CanvasTexture`s generated in code (use `rng`; nothing downloaded): `stone` (staggered blocks with mortar and per-block tone variation), `planks` (wood boards with grain and seams), `shingles` (overlapping roof tiles), `plaster` (soft speckle). Each is 256×256, uses `RepeatWrapping` and is created lazily on first use, never at import time, so tests in jsdom don't touch canvas.
- Modify: `src/scene/materials.ts`. Add `painted(surface: 'stone' | 'planks' | 'shingles' | 'plaster' | 'plain', color: string, emissive?: string): THREE.MeshStandardMaterial`, cached by its arguments. It uses `MeshStandardMaterial` with the surface texture tinted by `color`, roughness about 0.8, and no metalness except on gold trim.
- Modify: `src/scene/parts.tsx`. Primitives take an optional `surface` prop (painted material) and an optional `bevel` radius. `Box` with a bevel renders drei `<RoundedBox>`. `Roof` and `SlabRoof` get bevelled edges and a default 15% eave overhang.
- Modify: the 9 files in `src/scene/buildings/`, plus `src/scene/Decor.tsx`. Make them chunkier:
  - thicker walls and wider plinths, with corner stones on stone buildings;
  - oversized, overhanging, slightly bowed or thick roofs in rich colours, with gold ridge caps or finials;
  - bevelled beams and window frames, with deeper window recesses;
  - a few props per building (barrels, crates, lanterns, banners) where they don't break the footprint.
- Modify: `src/scene/World.tsx`. Use a warmer sun (`#fff0d6`, tuned intensity) and a tuned hemisphere light. Add a soft dark contact-shadow decal under each building (a radial-gradient texture on a ground plane, sized from `footprint`).
- Modify: `src/scene/Scene.tsx`. Add a gentle glow on emissive windows and gold through `@react-three/postprocessing` (`Bloom` with a high luminance threshold, plus a subtle `Vignette`). Turn the effects off on coarse-pointer or touch devices, and when drei's `PerformanceMonitor` reports a decline. Tone mapping may move from `flat` to ACES if it looks better; decide by screenshot (A12).
- Modify: `package.json`. Add `@react-three/postprocessing ^2.16.3` (the 2.x line supports fiber 8; 3.x needs fiber 9 and React 19).
- Modify if needed: `src/village.ts` footprints and heights, if chunkier buildings need more room. The overlap, island and route tests must still pass.

**Interfaces:**
- Consumes: Task 5A's layout. `MODELS`, `Sparkles`, `DustRing` and every model's props stay exactly as they are, because Task 6 consumes them unchanged.
- Produces: `painted(...)`, the `surface` and `bevel` props on primitives, and `src/scene/textures.ts`.

- [ ] **Step 1: Build textures and materials.** Write `textures.ts` and `painted()`, check them on one building (the Keep), and take a close-up screenshot.
- [ ] **Step 2: Convert all nine buildings**, then the windmill, dock and boat. Nature (trees, rocks) may stay cel-shaded if the screenshots look cohesive; otherwise move them to `painted('plain', …)` too.
- [ ] **Step 3: Tune the lighting and glow,** with the effects off on touch devices.
- [ ] **Step 4: Re-measure every model** against its `footprint` and `height` (A10) and record the table in the report. Adjust `village.ts` if needed and re-run `npm test`.
- [ ] **Step 5: Verify.** Take a 1440×900 overview, close-ups (2–3 buildings each), a 390×844 portrait, and a side-by-side comparison with `shots/t5-fix-desktop.png`. Expected: buildings that look sculpted and textured rather than flat-shaded, warm light, readable from the home view, under about 300 draw calls, and no frame-time regression worth noting on desktop.
- [ ] **Step 6: Pause for the user's look approval** before Task 6: show them the overview and close-ups.
- [ ] **Step 7: Commit:** "feat: chunkier, painted building style".

### Task 6: Building interaction wrapper — DONE (`0c0859b`, `0c544b3`, `1d87a98`; Task 6A `0277202`, `72b5731`)

**Files:**
- Create: `src/scene/anim.ts`, `src/scene/Building.tsx`, `src/scene/Label.tsx`
- Test: `src/scene/anim.test.ts`

**Interfaces:**
- Consumes: `MODELS`, `Sparkles`, `DustRing` (Task 5); `store`, `isClick` (Task 3); `buildings` (Task 2).
- Produces: `easeOutBounce(t)`, `easeOutBack(t)`, `dropPose(tSinceStart: number): { y: number; scale: number; landed: boolean }` (a 0.7 s drop from y=12, scale 0.3→1); `squash(tSinceClick: number): { sx: number; sy: number }` (decays to 1 within 0.6 s); `<Building def={BuildingDef} order={number} />`.

- [ ] **Step 1: Write the failing tests**

```ts
test('dropPose', () => {
  expect(dropPose(-0.1)).toMatchObject({ scale: 0, landed: false });
  expect(dropPose(0).y).toBeCloseTo(12);
  expect(dropPose(0.7)).toMatchObject({ y: 0, scale: 1, landed: true });
});
test('squash settles', () => {
  expect(squash(0.1).sy).toBeLessThan(1);
  expect(squash(0.6)).toEqual({ sx: 1, sy: 1 });
});
test('easings hit the endpoints', () => {
  for (const f of [easeOutBounce, easeOutBack]) { expect(f(0)).toBeCloseTo(0); expect(f(1)).toBeCloseTo(1); }
});
```

- [ ] **Step 2:** Run `npm test`. Expected: FAIL.
- [ ] **Step 3: Implement `anim.ts`, then `Building.tsx`.** Building start delay = `0.3 + order·0.12` s after `startedAt`, or 0 with reduced motion. On landing, fire `DustRing` and a little squash. The building is hidden until `started`. Hover sets `store.hovered` and the cursor to pointer. Click selects only when `isClick(e.delta)`, then fires the squash and `Sparkles`. Under the building, a gold pulsing `RingGeometry(footprint, footprint+0.25)` at y 0.06 shows while hovered or selected.
  Notes carried over from the Task 5 review:
  - Pass `Sparkles` a height-based origin, for example `position={[0, def.height * 0.5, 0]}`. The default `[0, 1, 0]` hides the burst inside the Keep's walls.
  - Drive the `Sparkles`/`DustRing` `trigger` with an incrementing counter, never values that toggle back to an earlier number: a 1→0→1 change within 0.8 s doesn't restart the burst. Add a small unit test pinning the trigger rule (mount value doesn't fire, same value doesn't fire, new non-zero value fires).
  - The Keep and Forge chimney smoke rises past their label heights, so give those labels a small upward offset or lower the smoke's rise.
- [ ] **Step 4: Implement `Label.tsx`.** Use drei `<Html center position={[0, height, 0]} zIndexRange={[20, 0]}>` with a `<button>` (name plus tag pill) that also selects the building, appears after landing and scales up on hover or select.
- [ ] **Step 5:** Run `npm test` and take a screenshot with `?autostart=1` (added in Task 4, A3). Expected: PASS, with labels and buildings in place.
- [ ] **Step 6: Commit:** "feat: building intro, hover and click animation".

### Task 7: Camera rig and controls — DONE (`103caee`, `36e931a`)

> **Carried notes (from Tasks 5–6A):** `clampTarget` is still circular (radius 16); make it fit the square island. Home framing crops the dock and boat. In portrait, side labels (Trophy Monument, Salesforce Spire) clip at the screen edges, and the Keep's label floats high (height 10). Fix these with framing or label heights.

**Files:**
- Create: `src/scene/CameraRig.tsx`
- Modify: `src/scene/Scene.tsx`

**Interfaces:**
- Consumes: `framingDistance`, `focusPose`, `clampTarget`, `HOME_DIR` (Task 3); `store`.
- Produces: `<CameraRig />` inside the Canvas.

- [ ] **Step 1: Set the controls.** `MapControls` with `makeDefault`, `enableDamping`, `minDistance 12`, `maxDistance 60`, `minPolarAngle 0.5`, `maxPolarAngle 1.1`.
- [ ] **Step 2: Build the intro and fly-to.** Before start, the camera parks at `HOME_DIR·70`. On `started`, fly to `HOME_DIR·framingDistance(aspect)`. On `selected`, fly to `focusPose(...)`. On deselect, stay put. Each frame, lerp target and position with `k = 1 − exp(−3.5·dt)` (k=1 with reduced motion) and stop within 0.05. The controls' `start` event cancels any flight. Apply `clampTarget` every frame and move the camera by the same correction.
  Note carried over from Task 4: at 1440×900 the current home view (distance about 43 from `framingDistance`) cuts off the near edge of the island, including the dock and boat. Decide the first view here, for example by aiming the home target slightly toward the camera or pulling back a little, and check it in the 1440×900 screenshot.
- [ ] **Step 3: Verify.** Take screenshots at 1440×900 and 390×844 with `?autostart=1&select=forge` (param added in Task 4, A3). Expected: desktop shows the forge left of centre with the panel on the right; mobile shows the forge above the sheet.
- [ ] **Step 4: Commit:** "feat: camera rig".

### Task 8: Villagers — DONE (`9d55b34`)

**Files:**
- Create: `src/scene/Villagers.tsx`

**Interfaces:**
- Consumes: `routeBetween`, `destinations`, `doorPoint` (Task 2); `rng`.
- Produces: `<Villagers count={6} />`.

- [ ] **Step 1: Model the villagers.** Each villager is a capsule body (`CapsuleGeometry(0.18, 0.3, 4, 8)`) with a seeded shirt colour, a sphere head (skin tones), and an optional hat (a cone, or a flat cylinder brim) — all original.
- [ ] **Step 2: Write the behaviour.** A villager walks the `routeBetween` polyline at 1.3 u/s, bobs (`|sin(10t)|·0.08`) and eases toward its heading (`atan2(dx, dz)`). At each door it pauses 1–3 s, then picks a new random destination. Villagers appear after `started`. With reduced motion, they stand at their doors.
- [ ] **Step 3: Verify.** Take a screenshot with `--virtual-time-budget=10000`. Expected: villagers on the paths and plaza, never inside buildings.
- [ ] **Step 4: Commit:** "feat: villagers".

### Task 9: Splash and HUD — DONE (`fab638f`, `58dd3ff`, `6bdd693`)

> **Carried note (A16):** the Enter button sets `started: true` only. Don't compute `startedAt`.
>
> **Carried from Task 7:** select buildings only through `select(id)` in store.ts (R18: it bumps `selectSeq` so re-selecting flies again). On phones the labels overlap heavily: shrink them and/or hide the tag pills on narrow screens (Task 9 or 10). The camera parks at HOME_TARGET + HOME_DIR·70 before start, so the splash sits over a far view of the island.

**Files:**
- Create: `src/ui/Splash.tsx`, `src/ui/Hud.tsx` (player card, resources, dock, Quick View/Resume buttons, hint toast), `src/ui/useCountUp.ts`
- Modify: `src/App.tsx`, `src/styles.css`

**Interfaces:**
- Consumes: `data`, `initials`, `firstName`; `buildings`; `store`.
- Consumes: `applyUrlParams` (Task 4, A3) for `?autostart=1` and `?select=<id>`. Produces: `useCountUp(target: number, run: boolean, ms = 1500): number`.

- [ ] **Step 1: Build the splash.** Title `${firstName}'s Dev Village`, `personal.roleFraming`, an "Enter village" button (`store.set({ started: true, startedAt: now })`) and a "Quick View" text button. It sits over the live island with a soft vignette.
- [ ] **Step 2: Build the HUD.** Top-left player card: a shield with `initials`, `personal.name`, `personal.title`. Top-right: 4 resource bars (Points `112,775`, Badges, Trails, Superbadges, all from `data.trailhead`) using `useCountUp`; clicking any of them selects `lookout`. Bottom-center dock: one round button per building with a lucide icon (`Castle`, `Briefcase`, `Home`, `Mail`, `Cloud`, `Binoculars`, `Trophy`, `Hammer`, `BookOpen`), `aria-label` = name and a tooltip. Bottom-left: Quick View and Resume (`personal.links.resumeFile`, new tab). Hint toast: "Drag to explore · Scroll to zoom · Tap a building", shown for 6 s. Every HUD layer has z-index ≥ 50.
- [ ] **Step 3: Verify.** Run `npm run build`, then take splash and `?autostart=1` screenshots at both sizes. Expected: nothing overlaps; the dock scrolls sideways on mobile.
- [ ] **Step 4: Commit:** "feat: splash and HUD".

### Task 10: Building panels — DONE (`7489d89`, `614fb46`)

> **Changed by A17 (your request):** there is no panel per hut. `PANELS.workshop` is one **Workshop panel** that lists every project from `data.projects` (name, dates, tech chips, links; sections without data are left out, as in edge case 1), as stacked cards or tabs. Drop the prev/next between huts. The About panel's "See projects" button opens `workshop`. Rewrite the `project panel omits missing fields` test against the Workshop panel. `shortProjectName` is unused now; use it for tab titles, or remove it with its test.

**Files:**
- Create: `src/ui/Panel.tsx` (shell: right drawer at ≥900 px, bottom sheet at 55vh below that; wood header with icon, name and tag; close button; Esc closes), `src/ui/panels/{About,Experience,Project,Contact,Salesforce,Trailhead,Achievements,WebSkills,Education}.tsx` (each exports `<Name>Panel`, A4), `src/ui/panels/index.ts` (`PANELS: Record<BuildingKind, (p: { def: BuildingDef }) => JSX.Element>`), `src/ui/Chips.tsx`
- Test: `src/ui/panels/panels.test.tsx`

**Interfaces:**
- Consumes: `data`, `formatRange`, `buildingById`, `store`.
- Produces: `<Panel />`, which renders `PANELS[def.kind]` for `store.selected`.

- [ ] **Step 1: Write the failing tests**

```tsx
test('project panel omits missing fields', () => {
  const i = data.projects.findIndex(p => !p.liveDemo);   // Uber Clone
  const { container, queryByText } = render(<ProjectPanel def={buildingById(`project-${i}`)!} />);
  expect(queryByText(/live demo/i)).toBeNull();
  expect(queryByText(/features/i)).toBeNull();
  expect(container.textContent).not.toMatch(/undefined|null/);
});
test('experience shows Present for an open role', () => {
  render(<ExperiencePanel def={buildingById('guild')!} />);
  expect(screen.getByText('Jul 2026 – Present')).toBeTruthy();
});
test('contact never shows the phone number', () => {
  const { container } = render(<ContactPanel def={buildingById('post')!} />);
  expect(container.textContent).not.toContain('7033451256');
  expect(container.textContent).toContain(data.personal.email);
});
test('trailhead hides empty certifications', () => {
  render(<TrailheadPanel def={buildingById('lookout')!} />);
  expect(screen.queryByText(/certification/i)).toBeNull();
  expect(screen.getByText('112,775')).toBeTruthy();
});
```

- [ ] **Step 2:** Run `npm test`. Expected: FAIL.
- [ ] **Step 3: Implement the panels** per the Design table. The About panel's buttons "See projects" (→ `project-0`) and "Get in touch" (→ `post`) make it a hub. The Project panel has prev/next between huts. The panel slides in (transform plus opacity, 220 ms, ease-out; instant with reduced motion), and focus moves to its heading on open.
- [ ] **Step 4:** Run `npm test`. Expected: PASS. Then take a screenshot with `?autostart=1&select=project-0`.
- [ ] **Step 5: Commit:** "feat: building panels".

### Task 11: Quick View, WebGL fallback and accessibility — DONE (`6305525`, `436fb64`)

> **Carried from Tasks 9–10:** `quickView: true` is set by the splash, the HUD and the phone panel header; nothing renders it yet. Quick View must sit above the panel (z > 55) and the splash (60), and handle its own Esc: Panel ignores Esc while `quickView` is true. Phone panel buttons are 38 px; raise them to 44 if the header allows.

**Files:**
- Create: `src/ui/QuickView.tsx`, `src/webgl.ts`
- Modify: `src/App.tsx`
- Test: `src/App.test.tsx`

**Interfaces:**
- Consumes: the panel bodies from Task 10, reused section by section so content isn't duplicated.
- Produces: `hasWebGL(): boolean`; `<QuickView onClose?: () => void />` (full-screen, scrollable, with a section nav; when `onClose` is absent it is the whole page).

- [ ] **Step 1: Write the failing test**

```tsx
test('falls back to Quick View without WebGL', () => {
  render(<App />);                 // jsdom has no WebGL
  for (const h of ['About', 'Experience', 'Projects', 'Skills', 'Trailhead', 'Education', 'Achievements', 'Contact'])
    expect(screen.getByRole('heading', { name: h })).toBeTruthy();
  expect(screen.queryByRole('button', { name: /enter village/i })).toBeNull();
});
```

- [ ] **Step 2:** Run `npm test`. Expected: FAIL.
- [ ] **Step 3: Implement.** `hasWebGL` returns false if `typeof WebGL2RenderingContext === 'undefined'`, otherwise tries `canvas.getContext('webgl2')` inside try/catch (A5). `App` lazy-loads `Scene` with `React.lazy` so the 3D bundle never loads in the fallback. Esc closes Quick View and panels. The dock and labels are real `<button>`s with visible focus rings.
- [ ] **Step 4:** Run `npm test`. Expected: PASS.
- [ ] **Step 5: Commit:** "feat: quick view, fallback, keyboard access".

### Task 12: Performance, polish and README — DONE (`f5b9ee3`, `ceb6778`, `2ffe042`, `0c91253`, `ec14917`)

> **Carried from Tasks 10–11:** canvas labels hide behind the top-right resource bars on desktop; in the error-boundary fallback, hide the skip link and QuickViewLayer (duplicate ids); handle `webglcontextlost` mid-session by switching to Quick View; prefetch the Splash chunk so there's no empty-sky frame on load.
>
> **Carried from Task 8:** villagers sidestep across the door when they leave (start the track at their current position); export `useIntroTime` and share it with Villagers; skip the instanceMatrix upload when idle; export the Guild and Workshop plinth-front constants for the door test.
>
> **Carried notes:** `vite build` stalls when it writes `dist/` inside the OneDrive folder, but builds fine to a folder outside it. Note this in the README, or build outside OneDrive or exclude `dist` from sync. Performance: RoundedBox bevel cost, castShadow on small props (584 draw calls), and per-frame allocations in `anim.ts`.

**Files:**
- Modify: as needed
- Create: `README.md`

- [ ] **Step 1: Tune performance.** Use `frameloop="always"` but pause rendering when `document.hidden`. Share geometries for repeated parts. Keep draw calls under about 300 (check with `gl.info.render.calls` logged once in dev).
- [ ] **Step 2: Check the build.** Run `npm run build`. Expected: no type errors; the main chunk is small and the three.js scene is a separate lazy chunk.
- [ ] **Step 3: Take the final screenshots.** Desktop 1440×900 and mobile 390×844: splash, overview, one panel per building kind. Expected: no overlaps, readable labels, a coherent cartoon look.
- [ ] **Step 4: Write the README.** Cover the run commands, the fact that content comes from `../portfolio_data.json`, the building → content table, and the deploy note: the build needs the parent folder, so deploy from a repo that holds both, or add a prebuild step that copies the JSON in.
- [ ] **Step 5:** Run `npm test && npm run build`. Expected: all pass.
- [ ] **Step 6: Commit:** "chore: polish, performance, README".

## Open decisions (yours, before deploying — not needed to build)

1. **Git and hosting home.** `3dportfolio/` sits outside the existing `portfolio/` repo, and it reads `../portfolio_data.json`. Does it become its own repo, or a folder inside `portfolio/` (and so read `client/src/data/portfolio_data.json`)?
2. **Contact.** DECIDED (2026-12-24): the user asked for the live site's Netlify + Resend form. Ported: `netlify/functions/contact.ts` (verbatim), `netlify.toml`, `public/_redirects`, `.env.example`, `src/ui/panels/ContactForm.tsx` in the Messenger Post panel (and so in Quick View), with tests. Mailto plus copy-email stay as the fallback. Remaining: set `RESEND_API_KEY` and `CONTACT_TO` on Netlify.
