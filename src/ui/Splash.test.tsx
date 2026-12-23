import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Splash } from './Splash';
import { Hud } from './Hud';
import { store } from '../store';
import { data, firstName } from '../data';
import { mockMedia } from './testMedia';

const reset = () => store.set({ selected: null, hovered: null, started: false, startedAt: 0, quickView: false });

describe('Splash', () => {
  beforeEach(() => {
    reset();
    vi.useFakeTimers();
  });
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  test('shows the village title and role framing', () => {
    mockMedia();
    render(<Splash />);
    expect(screen.getByRole('heading').textContent).toBe(`${firstName}'s Dev Village`);
    expect(screen.getByText(data.personal.roleFraming)).toBeTruthy();
  });

  test('Enter sets started only, then fades out', () => {
    mockMedia();
    render(<Splash />);
    fireEvent.click(screen.getByRole('button', { name: 'Enter village' }));
    expect(store.get().started).toBe(true);
    expect(store.get().startedAt).toBe(0);
    expect(screen.getByRole('dialog').className).toContain('is-leaving');
    act(() => vi.advanceTimersByTime(1000));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  test('under reduced motion it disappears at once', () => {
    mockMedia({ reduce: true });
    render(<Splash />);
    fireEvent.click(screen.getByRole('button', { name: 'Enter village' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  test('focuses the dialog itself on mount, not the Enter button', () => {
    mockMedia();
    render(<Splash />);
    const dialog = screen.getByRole('dialog');
    expect(dialog.getAttribute('tabindex')).toBe('-1');
    expect(document.activeElement).toBe(dialog);
  });

  test.each([false, true])('after Enter, focus moves into the HUD (the player card); reduced motion %s', (reduce) => {
    mockMedia({ reduce });
    render(
      <>
        <Splash />
        <Hud />
      </>,
    );
    const enter = screen.getByRole('button', { name: 'Enter village' });
    enter.focus();
    fireEvent.click(enter);
    expect(document.activeElement).toBe(screen.getByRole('button', { name: new RegExp(data.personal.name) }));
  });

  test('is not shown when the village has already started (autostart)', () => {
    mockMedia();
    store.set({ started: true });
    render(<Splash />);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  test('Quick View asks for the quick view without starting', () => {
    mockMedia();
    render(<Splash />);
    fireEvent.click(screen.getByRole('button', { name: 'Quick View' }));
    expect(store.get().quickView).toBe(true);
    expect(store.get().started).toBe(false);
  });
});
