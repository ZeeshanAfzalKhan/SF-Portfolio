import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { LabelButton } from './Label';
import { store } from '../store';
import { buildingById } from '../village';

const forge = buildingById('forge')!;
const reset = () => store.set({ selected: null, hovered: null, started: false, startedAt: 0, quickView: false });

describe('LabelButton', () => {
  beforeEach(reset);
  afterEach(cleanup);

  test('is a button named by the building and its tag', () => {
    render(<LabelButton def={forge} />);
    const btn = screen.getByRole('button', { name: `${forge.name}, ${forge.tag}` });
    expect(btn.textContent).toContain(forge.name);
    expect(btn.textContent).toContain(forge.tag);
  });

  test('clicking it selects the building', () => {
    render(<LabelButton def={forge} />);
    fireEvent.click(screen.getByRole('button'));
    expect(store.get().selected).toBe('forge');
  });

  test('hovering or focusing it marks the building hovered, and leaving clears it', () => {
    render(<LabelButton def={forge} />);
    const btn = screen.getByRole('button');
    fireEvent.pointerEnter(btn);
    expect(store.get().hovered).toBe('forge');
    fireEvent.pointerLeave(btn);
    expect(store.get().hovered).toBeNull();
    fireEvent.focus(btn);
    expect(store.get().hovered).toBe('forge');
    fireEvent.blur(btn);
    expect(store.get().hovered).toBeNull();
  });

  test('leaving does not clear a different hovered building', () => {
    render(<LabelButton def={forge} />);
    const btn = screen.getByRole('button');
    store.set({ hovered: 'keep' });
    fireEvent.pointerLeave(btn);
    expect(store.get().hovered).toBe('keep');
  });

  test('shows the gold active state while hovered or selected', () => {
    render(<LabelButton def={forge} />);
    const btn = screen.getByRole('button');
    expect(btn.className).not.toContain('is-active');
    act(() => store.set({ selected: 'forge' }));
    expect(btn.className).toContain('is-active');
  });
});
