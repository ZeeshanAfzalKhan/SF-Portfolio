import { Html } from '@react-three/drei';
import { store, useStore } from '../store';
import type { BuildingDef, BuildingKind } from '../village';

/**
 * Extra height above `def.height` for kinds whose chimney smoke would
 * otherwise rise through the label.
 */
const LIFT: Partial<Record<BuildingKind, number>> = { forge: 1.5 };

function unhover(id: string) {
  if (store.get().hovered === id) store.set({ hovered: null });
}

/** The label itself: a real button (name plus tag pill) that selects its building. */
export function LabelButton({ def }: { def: BuildingDef }) {
  const active = useStore((s) => s.selected === def.id || s.hovered === def.id);
  const hover = () => store.set({ hovered: def.id });
  return (
    <button
      type="button"
      className={active ? 'label is-active' : 'label'}
      aria-label={`${def.name}, ${def.tag}`}
      onClick={() => store.set({ selected: def.id })}
      onPointerEnter={hover}
      onPointerLeave={() => unhover(def.id)}
      onFocus={hover}
      onBlur={() => unhover(def.id)}
    >
      <span className="label__name">{def.name}</span>
      <span className="label__tag">{def.tag}</span>
    </button>
  );
}

/** A floating label over a building, in the building's local space (the parent places it). */
export function Label({ def }: { def: BuildingDef }) {
  return (
    <Html center position={[0, def.height + (LIFT[def.kind] ?? 0), 0]} zIndexRange={[20, 0]}>
      <LabelButton def={def} />
    </Html>
  );
}
