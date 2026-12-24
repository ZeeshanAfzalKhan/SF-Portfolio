import { useEffect, useMemo, useRef, type SyntheticEvent } from 'react';
import { Html } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { select, store, useStore } from '../store';
import type { BuildingDef, BuildingKind } from '../village';
import { watchHudOverlap } from './hudOverlap';

/**
 * Extra height above `def.height` for kinds whose chimney smoke would
 * otherwise rise through the label.
 */
const LIFT: Partial<Record<BuildingKind, number>> = { forge: 1.5 };

function unhover(id: string) {
  if (store.get().hovered === id) store.set({ hovered: null });
}

/**
 * drei's Html mounts the label inside R3F's event-source element, so a pointer
 * event that bubbled out of the label would make R3F raycast at the wrong point
 * (hovering, selecting or deselecting some other building). The label's React
 * root sits inside that element, so stopping here stops it before R3F hears it.
 */
const keep = (e: SyntheticEvent) => e.stopPropagation();

/**
 * The label itself: a real button (name plus tag pill) that selects its building.
 * It fades while a HUD control covers it, or (given `depth`, the camera's distance
 * to the building) while it overlaps the label of a nearer building.
 */
export function LabelButton({ def, depth }: { def: BuildingDef; depth?: () => number }) {
  const active = useStore((s) => s.selected === def.id || s.hovered === def.id);
  const hover = () => store.set({ hovered: def.id });
  const ref = useRef<HTMLButtonElement>(null);
  // Fade out while under the HUD or the drawer, or crowding a nearer label (styles.css .is-faded).
  useEffect(() => watchHudOverlap(ref.current!, depth && { id: def.id, depth }), [def.id, depth]);
  return (
    <button
      ref={ref}
      type="button"
      className={active ? 'building-label is-active' : 'building-label'}
      aria-label={`${def.name}, ${def.tag}`}
      onClick={(e) => {
        e.stopPropagation();
        select(def.id);
      }}
      onPointerMove={keep}
      onPointerDown={keep}
      onPointerUp={keep}
      onDoubleClick={keep}
      onContextMenu={keep}
      onPointerEnter={hover}
      onPointerLeave={() => unhover(def.id)}
      onFocus={hover}
      onBlur={() => unhover(def.id)}
    >
      <span className="building-label__name">{def.name}</span>
      <span className="building-label__tag">{def.tag}</span>
    </button>
  );
}

/** A floating label over a building, in the building's local space (the parent places it). */
export function Label({ def }: { def: BuildingDef }) {
  const camera = useThree((s) => s.camera);
  // The camera's distance to the building (no three import here, so the label stays light in tests).
  const depth = useMemo(() => () => {
    const { x, y, z } = camera.position;
    return Math.hypot(x - def.x, y - def.height, z - def.z);
  }, [camera, def]);
  return (
    <Html center position={[0, def.height + (LIFT[def.kind] ?? 0), 0]} zIndexRange={[20, 0]}>
      <LabelButton def={def} depth={depth} />
    </Html>
  );
}
