/// <reference types="vite/client" />
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import raw from '../../../../portfolio_data.json';
import css from '../../styles.css?raw';
import { data, shortProjectName } from '../../data';
import { select, store } from '../../store';
import { buildingById, buildings } from '../../village';
import { DESKTOP_MIN_W, PANEL_W, SHEET_FRACTION } from '../../camera';
import { Panel } from '../Panel';
import { Hud } from '../Hud';
import { mockMedia } from '../testMedia';
import { PANELS } from './index';
import { ProjectPanel } from './Project';
import { ExperiencePanel } from './Experience';
import { ContactPanel } from './Contact';
import { TrailheadPanel } from './Trailhead';
import { AboutPanel } from './About';

const reset = () =>
  store.set({ selected: null, selectSeq: 0, hovered: null, started: true, startedAt: 0, quickView: false });

beforeEach(() => {
  reset();
  mockMedia({ reduce: true });
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('building panels', () => {
  test('PANELS has a panel for every building kind', () => {
    for (const b of buildings) expect(typeof PANELS[b.kind]).toBe('function');
  });

  test('the workshop lists every project as a tab, and omits missing fields', () => {
    render(<ProjectPanel def={buildingById('workshop')!} />);
    const tabs = screen.getAllByRole('tab');
    expect(tabs.map((t) => t.textContent)).toEqual(data.projects.map((p) => shortProjectName(p.name)));
    const i = data.projects.findIndex((p) => !p.liveDemo);
    expect(i).toBeGreaterThanOrEqual(0);
    fireEvent.click(tabs[i]);
    expect(tabs[i].getAttribute('aria-selected')).toBe('true');
    const tabpanel = screen.getByRole('tabpanel');
    expect(within(tabpanel).getByRole('heading', { name: data.projects[i].name })).toBeTruthy();
    expect(within(tabpanel).queryByText(/live demo/i)).toBeNull();
    expect(within(tabpanel).queryByText(/features/i)).toBeNull();
    expect(within(tabpanel).queryByText(/overview/i)).toBeNull();
    expect(within(tabpanel).getByRole('link', { name: /github/i }).getAttribute('href')).toBe(data.projects[i].github);
    expect(tabpanel.textContent).not.toMatch(/undefined|null/);
  });

  test('a full project shows its stack, sections, features and both links', () => {
    render(<ProjectPanel def={buildingById('workshop')!} />);
    const p = data.projects[0];
    const tabpanel = screen.getByRole('tabpanel');
    for (const s of p.stack) expect(within(tabpanel).getByText(s)).toBeTruthy();
    expect(within(tabpanel).getByText(p.description)).toBeTruthy();
    expect(within(tabpanel).getByText(p.problem!)).toBeTruthy();
    expect(within(tabpanel).getByText(p.outcome!)).toBeTruthy();
    expect(within(tabpanel).getByText(p.overview!)).toBeTruthy();
    expect(within(tabpanel).getByText(p.features![0].title)).toBeTruthy();
    expect(within(tabpanel).getByRole('link', { name: /live demo/i }).getAttribute('href')).toBe(p.liveDemo);
  });

  test('arrow keys move between project tabs', () => {
    render(<ProjectPanel def={buildingById('workshop')!} />);
    const tabs = screen.getAllByRole('tab');
    tabs[0].focus();
    fireEvent.keyDown(tabs[0], { key: 'ArrowRight' });
    expect(document.activeElement).toBe(tabs[1]);
    expect(tabs[1].getAttribute('aria-selected')).toBe('true');
    fireEvent.keyDown(tabs[1], { key: 'End' });
    expect(document.activeElement).toBe(tabs[tabs.length - 1]);
  });

  test('experience shows Present for an open role', () => {
    render(<ExperiencePanel def={buildingById('guild')!} />);
    expect(screen.getByText('Jul 2026 – Present')).toBeTruthy();
    for (const e of data.experience) expect(screen.getByRole('heading', { name: e.role })).toBeTruthy();
  });

  test('contact never shows the phone number, and shows the email with mailto', () => {
    const { container } = render(<ContactPanel def={buildingById('post')!} />);
    expect(container.textContent).not.toContain('7033451256');
    expect(container.innerHTML).not.toContain('tel:');
    expect(container.textContent).toContain(data.personal.email);
    expect(screen.getByRole('link', { name: data.personal.email }).getAttribute('href')).toBe(`mailto:${data.personal.email}`);
  });

  test('contact copies the email and says so', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } });
    const { container } = render(<ContactPanel def={buildingById('post')!} />);
    const status = within(container.querySelector<HTMLElement>('.pnl-mail')!).getByRole('status');
    expect(status.textContent).toBe('');
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /copy/i }));
    });
    expect(writeText).toHaveBeenCalledWith(data.personal.email);
    expect(status.textContent).toBe('Copied');
  });

  test('contact form posts the message to /api/contact and says it was sent', async () => {
    const fetch = vi.fn().mockResolvedValue(new Response('{"ok":true}', { status: 200 }));
    vi.stubGlobal('fetch', fetch);
    render(<ContactPanel def={buildingById('post')!} />);
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Ada' } });
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'ada@example.com' } });
    fireEvent.change(screen.getByLabelText('Message'), { target: { value: 'Hello there, nice village!' } });
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Send message' }));
    });
    const [url, init] = fetch.mock.calls[0];
    expect(url).toBe('/api/contact');
    expect(JSON.parse(init.body)).toEqual({ name: 'Ada', email: 'ada@example.com', message: 'Hello there, nice village!', company: '' });
    expect(screen.getByText('Thanks, your message was sent.')).toBeTruthy();
    expect((screen.getByLabelText('Message') as HTMLTextAreaElement).value).toBe('');
  });

  test('contact form shows the server error and offers email instead', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{"error":"Could not send your message right now."}', { status: 502 })));
    render(<ContactPanel def={buildingById('post')!} />);
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Ada' } });
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'ada@example.com' } });
    fireEvent.change(screen.getByLabelText('Message'), { target: { value: 'Hello there, nice village!' } });
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Send message' }));
    });
    expect(screen.getByText(/Could not send your message right now\./)).toBeTruthy();
    const fallback = screen.getByRole('link', { name: 'Send by email instead' });
    expect(fallback.getAttribute('href')!.startsWith(`mailto:${data.personal.email}?subject=`)).toBe(true);
  });

  test('trailhead hides empty certifications and shows the points', () => {
    expect(data.trailhead.certifications).toHaveLength(0);
    render(<TrailheadPanel def={buildingById('lookout')!} />);
    expect(screen.queryByText(/certification/i)).toBeNull();
    expect(screen.getByText(data.trailhead.points.toLocaleString('en-US'))).toBeTruthy();
    for (const s of data.trailhead.superbadges) expect(screen.getByText(s)).toBeTruthy();
  });

  test('about: See projects opens the workshop, Get in touch opens the post', () => {
    render(<AboutPanel def={buildingById('keep')!} />);
    fireEvent.click(screen.getByRole('button', { name: /see projects/i }));
    expect(store.get().selected).toBe('workshop');
    fireEvent.click(screen.getByRole('button', { name: /get in touch/i }));
    expect(store.get().selected).toBe('post');
    const hrefs = screen.getAllByRole('link').map((a) => a.getAttribute('href'));
    const l = data.personal.links;
    expect(hrefs).toEqual(expect.arrayContaining([l.github, l.linkedin, l.devto, l.trailhead, l.resumeFile]));
  });

  test('no panel renders "undefined" or "null", nor any case-study content, for any building or project tab', () => {
    const hidden = (raw as { achievementAreasForCaseStudies: { area: string; note: string }[] }).achievementAreasForCaseStudies;
    for (const b of buildings) {
      act(() => select(b.id));
      const { container, unmount } = render(<Panel />);
      const texts = [container.textContent ?? ''];
      if (b.kind === 'workshop') {
        for (const tab of screen.getAllByRole('tab')) {
          fireEvent.click(tab);
          texts.push(container.textContent ?? '');
        }
      }
      for (const text of texts) {
        expect(text.length).toBeGreaterThan(20);
        expect(text, b.id).not.toMatch(/undefined|null|NaN/);
        expect(text).not.toContain('7033451256');
        for (const h of hidden) {
          expect(text).not.toContain(h.area);
          expect(text).not.toContain(h.note);
        }
      }
      unmount();
    }
  });
});

describe('panel shell', () => {
  test('renders nothing when nothing is selected or before the village starts', () => {
    const { container, rerender } = render(<Panel />);
    expect(container.innerHTML).toBe('');
    store.set({ started: false, selected: 'keep' });
    rerender(<Panel />);
    expect(container.innerHTML).toBe('');
  });

  test('is a labelled region with the building name and tag, and focuses its heading on open', () => {
    render(<Panel />);
    act(() => select('guild'));
    const region = screen.getByRole('region', { name: 'Guild Hall' });
    expect(region.textContent).toContain(buildingById('guild')!.tag);
    expect(document.activeElement).toBe(within(region).getByRole('heading', { level: 2, name: 'Guild Hall' }));
  });

  test('the close button closes it', () => {
    render(<Panel />);
    act(() => select('library'));
    fireEvent.click(screen.getByRole('button', { name: 'Close Library' }));
    expect(store.get().selected).toBeNull();
    expect(screen.queryByRole('region')).toBeNull();
  });

  test('Esc closes it, wherever focus is', () => {
    render(<Panel />);
    act(() => select('forge'));
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(store.get().selected).toBeNull();
    expect(screen.queryByRole('region')).toBeNull();
  });

  test('switching buildings swaps the content in the same shell and moves focus to the new heading', () => {
    render(<Panel />);
    act(() => select('guild'));
    const region = screen.getByRole('region');
    act(() => select('post'));
    expect(screen.getByRole('region', { name: 'Messenger Post' })).toBe(region);
    expect(document.activeElement?.textContent).toBe('Messenger Post');
    expect(document.activeElement?.tagName).toBe('H2');
  });

  test('closing returns focus to the element that opened it', () => {
    render(
      <>
        <Hud />
        <Panel />
      </>,
    );
    const btn = screen.getByRole('button', { name: 'Web Forge' });
    btn.focus();
    fireEvent.click(btn);
    expect(document.activeElement?.textContent).toBe('Web Forge');
    expect(document.activeElement?.tagName).toBe('H2');
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(document.activeElement).toBe(btn);
  });

  test('when the opener is gone, closing focuses the building’s dock button', () => {
    render(
      <>
        <Hud />
        <Panel />
      </>,
    );
    act(() => select('keep'));
    // "See projects" lives inside the panel and is replaced by the Workshop's content.
    const seeProjects = screen.getByRole('button', { name: /see projects/i });
    seeProjects.focus();
    fireEvent.click(seeProjects);
    fireEvent.click(screen.getByRole('button', { name: 'Close Project Workshop' }));
    const dock = screen.getByRole('toolbar', { name: 'Buildings' });
    expect(document.activeElement).toBe(within(dock).getByRole('button', { name: 'Project Workshop' }));
  });

  test('Esc with focus outside the panel closes it without moving focus', () => {
    render(
      <>
        <Hud />
        <Panel />
      </>,
    );
    act(() => select('spire'));
    const resume = screen.getByRole('link', { name: /resume/i });
    resume.focus();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(document.activeElement).toBe(resume);
  });

  test('slides out over 220 ms when motion is allowed, then unmounts', () => {
    mockMedia({ reduce: false });
    vi.useFakeTimers();
    render(<Panel />);
    act(() => select('monument'));
    act(() => store.set({ selected: null }));
    const region = screen.getByRole('region', { hidden: true });
    expect(region.className).toContain('is-leaving');
    act(() => vi.advanceTimersByTime(220));
    expect(screen.queryByRole('region', { hidden: true })).toBeNull();
  });

  test('the HUD makes room for the panel while one is open', () => {
    render(<Hud />);
    const hud = document.querySelector('.hud')!;
    expect(hud.classList.contains('has-panel')).toBe(false);
    act(() => select('keep'));
    expect(hud.classList.contains('has-panel')).toBe(true);
  });

  test('styles.css matches the camera’s panel geometry', () => {
    expect(css).toContain(`--panel-w: ${PANEL_W}px;`);
    // One number feeds both the dvh height and its vh fallback.
    expect(css).toContain(`--sheet-pct: ${Math.round(SHEET_FRACTION * 100)};`);
    expect(css).toContain('height: calc(var(--sheet-pct) * 1vh);');
    expect(css).toContain('height: calc(var(--sheet-pct) * 1dvh);');
    // The breakpoints of the panel's own drawer and sheet blocks.
    const drawer = /@media \(min-width: (\d+)px\) \{\s*\.panel \{/.exec(css);
    const sheet = /@media \(max-width: (\d+)px\) \{\s*\.panel \{/.exec(css);
    expect(Number(drawer?.[1])).toBe(DESKTOP_MIN_W);
    expect(Number(sheet?.[1])).toBe(DESKTOP_MIN_W - 1);
  });

  test('the header has a Quick View button, so the full text stays one click away under the phone sheet', () => {
    render(<Panel />);
    act(() => select('post'));
    fireEvent.click(screen.getByRole('button', { name: 'Quick View' }));
    expect(store.get().quickView).toBe(true);
  });

  test('Esc leaves the panel open while Quick View is up, or while typing', () => {
    render(<Panel />);
    act(() => select('guild'));
    act(() => store.set({ quickView: true }));
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(store.get().selected).toBe('guild');
    act(() => store.set({ quickView: false }));
    fireEvent.keyDown(window, { key: 'Escape', isComposing: true });
    expect(store.get().selected).toBe('guild');
    const input = document.createElement('input');
    document.body.appendChild(input);
    fireEvent.keyDown(input, { key: 'Escape' });
    input.remove();
    expect(store.get().selected).toBe('guild');
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(store.get().selected).toBeNull();
  });

  test('the Workshop tab panel is focusable', () => {
    render(<ProjectPanel def={buildingById('workshop')!} />);
    expect(screen.getByRole('tabpanel').getAttribute('tabindex')).toBe('0');
  });
});
