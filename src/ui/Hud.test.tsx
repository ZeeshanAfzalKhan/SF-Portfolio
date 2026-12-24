import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Hint, Hud } from './Hud';
import { store } from '../store';
import { data, initials } from '../data';
import { buildings } from '../village';
import { mockMedia } from './testMedia';

/** The Trailhead points as the HUD shows them, e.g. 145,950. */
const POINTS = data.trailhead.points.toLocaleString('en-US');

const reset = () =>
  store.set({ selected: null, selectSeq: 0, hovered: null, started: true, startedAt: 0, quickView: false });

describe('Hud', () => {
  beforeEach(() => {
    reset();
    vi.useFakeTimers();
  });
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.unstubAllGlobals();
    // jsdom has no scrollIntoView; a test may define it, so always take it away again.
    delete (Element.prototype as Partial<Element>).scrollIntoView;
  });

  test('renders nothing before the village starts', () => {
    mockMedia();
    store.set({ started: false });
    const { container } = render(<Hud />);
    expect(container.innerHTML).toBe('');
  });

  test('the player card shows initials, name and title, never phone or email', () => {
    mockMedia({ reduce: true });
    const { container } = render(<Hud />);
    expect(screen.getByText(initials)).toBeTruthy();
    expect(screen.getByText(data.personal.name)).toBeTruthy();
    expect(screen.getByText(data.personal.title)).toBeTruthy();
    expect(container.textContent).not.toContain(data.personal.email);
    expect(container.innerHTML).not.toContain('mailto:');
    expect(container.innerHTML).not.toContain('tel:');
  });

  test('the player card says it opens The Keep, and does', () => {
    mockMedia();
    render(<Hud />);
    const card = screen.getByRole('button', { name: new RegExp(data.personal.name) });
    const describedBy = card.getAttribute('aria-describedby');
    expect(describedBy).toBeTruthy();
    expect(document.getElementById(describedBy!)?.textContent).toBe('Opens The Keep');
    fireEvent.click(card);
    expect(store.get().selected).toBe('keep');
  });

  test('the dock has one named button per building, in order, and a click selects it', () => {
    mockMedia();
    render(<Hud />);
    const dock = screen.getByRole('toolbar', { name: 'Buildings' });
    const buttons = within(dock).getAllByRole('button');
    expect(buttons.map((b) => b.getAttribute('aria-label'))).toEqual(buildings.map((b) => b.name));
    fireEvent.click(within(dock).getByRole('button', { name: 'Web Forge' }));
    expect(store.get().selected).toBe('forge');
    const seq = store.get().selectSeq;
    fireEvent.click(within(dock).getByRole('button', { name: 'Web Forge' }));
    expect(store.get().selectSeq).toBe(seq + 1);
  });

  test('the selected building’s dock button is marked current', () => {
    mockMedia();
    store.set({ selected: 'library' });
    render(<Hud />);
    const dock = screen.getByRole('toolbar', { name: 'Buildings' });
    expect(within(dock).getByRole('button', { name: 'Library' }).getAttribute('aria-current')).toBe('true');
    expect(within(dock).getByRole('button', { name: 'The Keep' }).getAttribute('aria-current')).toBeNull();
  });

  test('selecting a building scrolls its dock button into view (the tray scrolls on phones)', () => {
    mockMedia();
    const scrolled: string[] = [];
    Element.prototype.scrollIntoView = function (this: Element) {
      scrolled.push(this.getAttribute('aria-label') ?? '');
    };
    render(<Hud />);
    act(() => store.set({ selected: 'forge' }));
    expect(scrolled).toEqual(['Web Forge']);
  });

  test('resources show the Trailhead numbers, formatted, and open the Lookout', () => {
    mockMedia({ reduce: true });
    render(<Hud />);
    const t = data.trailhead;
    const res = screen.getByRole('group', { name: /Trailhead/ });
    const text = res.textContent ?? '';
    expect(text).toContain(POINTS);
    for (const n of [t.badges, t.trails, t.superbadgeCount]) expect(text).toContain(String(n));
    for (const label of ['Points', 'Badges', 'Trails', 'Superbadges']) expect(text).toContain(label);
    fireEvent.click(within(res).getAllByRole('button')[2]);
    expect(store.get().selected).toBe('lookout');
  });

  test('resources count up from 0 when motion is allowed', () => {
    mockMedia();
    vi.useRealTimers();
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance', 'setTimeout', 'Date'] });
    render(<Hud />);
    const res = screen.getByRole('group', { name: /Trailhead/ });
    expect(res.textContent).not.toContain(POINTS);
    act(() => vi.advanceTimersByTime(3000));
    expect(res.textContent).toContain(POINTS);
  });

  test('Quick View asks for the quick view; Resume opens the resume file in a new tab', () => {
    mockMedia();
    render(<Hud />);
    fireEvent.click(screen.getByRole('button', { name: 'Quick View' }));
    expect(store.get().quickView).toBe(true);
    const resume = screen.getByRole('link', { name: /Resume/ });
    expect(resume.getAttribute('href')).toBe(data.personal.links.resumeFile);
    expect(resume.getAttribute('target')).toBe('_blank');
    expect(resume.getAttribute('rel')).toContain('noopener');
  });

  test('the hint’s status region mounts empty, so the text arriving after is announced', () => {
    mockMedia();
    // No effects run in a server render: this is the first committed markup.
    const html = renderToStaticMarkup(<Hint />);
    expect(html).toMatch(/<div class="hud-hint[^"]*" role="status"><\/div>/);
  });

  test('the hint toast is a status message that fades after 6 s, keeping its text through the fade', () => {
    mockMedia();
    render(<Hud />);
    const status = screen.getByRole('status');
    expect(status.textContent).toBe('Drag to explore · Scroll to zoom · Tap a building');
    act(() => vi.advanceTimersByTime(6050));
    expect(status.className).toContain('is-hidden');
    expect(status.textContent).toBe('Drag to explore · Scroll to zoom · Tap a building');
    act(() => vi.advanceTimersByTime(1000));
    expect(status.textContent).toBe('');
  });

  test('the hint uses touch wording on coarse pointers', () => {
    mockMedia({ coarse: true });
    render(<Hud />);
    expect(screen.getByRole('status').textContent).toBe('Drag to explore · Pinch to zoom · Tap a building');
  });
});
