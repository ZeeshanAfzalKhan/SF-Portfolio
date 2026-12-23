import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import raw from '../../../portfolio_data.json';
import { data } from '../data';
import { select, store } from '../store';
import { Panel } from './Panel';
import { QuickView, QuickViewLayer } from './QuickView';
import { mockMedia } from './testMedia';

const SECTIONS = ['About', 'Experience', 'Projects', 'Skills', 'Trailhead', 'Education', 'Achievements', 'Contact'];

beforeEach(() => {
  store.set({ selected: null, selectSeq: 0, hovered: null, started: false, startedAt: 0, quickView: false, noWebGL: false });
  mockMedia({ reduce: true });
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

/** A button outside the layer that opens Quick View, as the splash and HUD do. */
function Opener() {
  return (
    <button type="button" onClick={() => store.set({ quickView: true })}>
      open
    </button>
  );
}

function openFromButton() {
  render(
    <>
      <Opener />
      <QuickViewLayer />
    </>,
  );
  const opener = screen.getByRole('button', { name: 'open' });
  opener.focus();
  fireEvent.click(opener);
  return opener;
}

describe('Quick View content', () => {
  test('has every section heading, in order, with a nav of in-page links', () => {
    render(<QuickView />);
    const h2 = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent);
    expect(h2).toEqual(SECTIONS);
    const nav = screen.getByRole('navigation', { name: /sections/i });
    const links = within(nav).getAllByRole('link');
    expect(links.map((a) => a.textContent)).toEqual(SECTIONS);
    for (const a of links) {
      const id = a.getAttribute('href')!.slice(1);
      expect(document.getElementById(id)).not.toBeNull();
    }
  });

  test('Skills holds Salesforce and Web skills as subsections', () => {
    render(<QuickView />);
    const skills = document.getElementById('qv-skills')!;
    expect(within(skills).getByRole('heading', { level: 3, name: 'Salesforce' })).toBeTruthy();
    expect(within(skills).getByRole('heading', { level: 3, name: 'Web skills' })).toBeTruthy();
    for (const s of data.skills.salesforce) expect(within(skills).getAllByText(s).length).toBeGreaterThan(0);
    for (const s of data.skills.mernStack) expect(within(skills).getAllByText(s).length).toBeGreaterThan(0);
  });

  test('every project is shown expanded, not as tabs', () => {
    render(<QuickView />);
    expect(screen.queryByRole('tablist')).toBeNull();
    const projects = document.getElementById('qv-projects')!;
    for (const p of data.projects) {
      expect(within(projects).getByRole('heading', { level: 3, name: p.name })).toBeTruthy();
      expect(within(projects).getByText(p.description)).toBeTruthy();
    }
  });

  test('never shows the phone number or the case-study areas, nor undefined/null', () => {
    const { container } = render(<QuickView />);
    const text = container.textContent ?? '';
    const r = raw as { personal: { phone: string }; achievementAreasForCaseStudies: { area: string; note: string }[] };
    expect(text).not.toContain(r.personal.phone);
    expect(text.replace(/\D/g, '')).not.toContain(r.personal.phone.replace(/\D/g, ''));
    for (const c of r.achievementAreasForCaseStudies) {
      expect(text).not.toContain(c.area);
      expect(text).not.toContain(c.note);
    }
    expect(text).not.toMatch(/undefined|null/);
    expect(container.innerHTML).not.toContain('tel:');
  });

  test('About has no village buttons (they would select buildings behind the overlay)', () => {
    render(<QuickView />);
    expect(screen.queryByRole('button', { name: /see projects|get in touch/i })).toBeNull();
  });
});

describe('Quick View overlay', () => {
  test('renders nothing until quickView is set', () => {
    const { container } = render(<QuickViewLayer />);
    expect(container.innerHTML).toBe('');
  });

  test('opens as a modal dialog and moves focus into it', () => {
    openFromButton();
    const dialog = screen.getByRole('dialog', { name: /quick view/i });
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(dialog.contains(document.activeElement)).toBe(true);
  });

  test('Esc closes it and focus returns to the opener', () => {
    const opener = openFromButton();
    fireEvent.keyDown(document.activeElement!, { key: 'Escape' });
    expect(store.get().quickView).toBe(false);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(opener);
  });

  test('the close button closes it and focus returns to the opener', () => {
    const opener = openFromButton();
    fireEvent.click(screen.getByRole('button', { name: /close quick view/i }));
    expect(store.get().quickView).toBe(false);
    expect(document.activeElement).toBe(opener);
  });

  test('Tab is trapped inside the dialog', () => {
    openFromButton();
    const dialog = screen.getByRole('dialog');
    const focusable = Array.from(dialog.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex="0"]'));
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    last.focus();
    fireEvent.keyDown(last, { key: 'Tab' });
    expect(document.activeElement).toBe(first);
    first.focus();
    fireEvent.keyDown(first, { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(last);
  });

  test('Esc in Quick View closes only Quick View, not an open panel underneath', () => {
    store.set({ started: true });
    act(() => select('keep'));
    // Quick View's layer first, so its listener is registered before the panel's.
    render(
      <>
        <QuickViewLayer />
        <Panel />
      </>,
    );
    act(() => store.set({ quickView: true }));
    fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' });
    expect(store.get().quickView).toBe(false);
    expect(store.get().selected).toBe('keep');
  });
});
